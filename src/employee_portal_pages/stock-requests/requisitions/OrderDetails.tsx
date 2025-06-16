import Swal from "sweetalert2";
import { formatDate } from "@/utils/helperFunction";
import axios from "axios";
import { useEffect, useState } from "react";
import { FaEdit, FaFilePdf, FaThumbsUp } from "react-icons/fa";
import EditOrderRequest from "./EditOrderRequest";
import { useValidateStockRequestMutation } from "@/redux/features/employee-portal-api/requisitons";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";

// Helper component for displaying key-value pairs
const DetailItem = ({ label, value, fullWidth = false }) => (
  <div className={`text-sm ${fullWidth ? "col-span-2" : ""}`}>
    <span className="font-semibold text-gray-600">{label}:</span>
    <span className="ml-2 text-gray-800">{value || "N/A"}</span>
  </div>
);

const OrderDetails = ({ order, setOpen, refetch }: any) => {
  const { employee } = useSelector((state: RootState) => state.employee_auth);

  console.log("empl", employee);

  const [editModalOpen, setEditModalOpen] = useState(false);

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_HR
        }/stock-requests/documents?id=${id}`,
        { withCredentials: true }
      );

      const documents = response?.data?.data;

      if (documents && documents.length > 0) {
        let delay = 0;

        documents.forEach((doc, index) => {
          const { base64, mimeType } = doc;

          if (base64) {
            try {
              // Check if base64 includes a data URL prefix and remove it if necessary
              let base64Data = base64;
              if (base64.includes(",")) {
                base64Data = base64.split(",")[1];
              }

              // Sanitize base64 string by removing invalid characters
              const sanitizedBase64 = base64Data.replace(
                /[^A-Za-z0-9+/=]/g,
                ""
              );

              // Ensure the base64 string length is a multiple of 4 (for correct padding)
              const paddedBase64 = sanitizedBase64.padEnd(
                Math.ceil(sanitizedBase64.length / 4) * 4,
                "="
              );

              // Convert base64 to binary data
              const byteCharacters = atob(paddedBase64);
              const byteNumbers = new Array(byteCharacters.length);
              for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
              }
              const byteArray = new Uint8Array(byteNumbers);

              // Create a Blob and open the document
              const blob = new Blob([byteArray], {
                type: mimeType || "application/pdf",
              });
              const blobUrl = URL.createObjectURL(blob);

              // Add a small delay between opening documents
              setTimeout(() => {
                window.open(
                  blobUrl,
                  "DocumentPopup" + index,
                  "width=800,height=900,scrollbars=yes,resizable=yes"
                );
                // Cleanup Blob URL
                setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
              }, delay);

              // Increment delay for the next document
              delay += 500; // 500ms delay between popups
            } catch (decodeError) {
              console.error(
                `Failed to process document ${doc.id}:`,
                decodeError
              );
              Swal.fire({
                title: "Invalid Document",
                text: `The document ${doc.id} could not be opened due to encoding issues.`,
                icon: "warning",
                confirmButtonColor: "#727cf5",
                showConfirmButton: true,
              });
            }
          } else {
            console.warn(
              `Document content for ${doc.id || "unknown"} is missing.`
            );
          }
        });
      } else {
        Swal.fire({
          title: "No Documents",
          text: "No documents are available for this requisition.",
          icon: "info",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Oops...",
        text: error?.response?.data?.error
          ? error?.response?.data?.error
          : "Something went wrong!",
        icon: "error",
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
      console.error("Failed to fetch document content:", error);
    }
  };

  const [
    makeDecision,
    { data: decisionData, isSuccess: decisionMade, error: decisionError },
  ] = useValidateStockRequestMutation();

  const handleDecisionMaking = async (status, order_id) => {
    const isApproved = status === "Approved";

    const result = await Swal.fire({
      title: "Confirm Your Decision",
      text: isApproved
        ? "You are about to approve this request. You can still edit the request before approval. This action cannot be undone."
        : "You are about to deny this request. Please provide a note explaining your decision. This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: isApproved ? "#28a745" : "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: isApproved ? "Yes, Approve" : "Yes, Deny",
      cancelButtonText: "Cancel",
      input: "textarea",
      inputPlaceholder: isApproved
        ? "Optional: Add a note for the requester/proccessor..."
        : "Required: Enter your reason for denial...",
      inputValidator: (value) => {
        if (!isApproved && !value) {
          return "Please provide a note before proceeding.";
        }
      },
    });

    if (result.isConfirmed) {
      const note = result.value || "";
      await makeDecision({
        status: status,
        id: order_id,
        approval_comment: note,
      });
    }
  };

  useEffect(() => {
    if (decisionMade) {
      const message = `${decisionData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
          setOpen();
        }
      });
    }
    if (decisionError) {
      if ("data" in decisionError) {
        const errorData = decisionError as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [decisionMade, decisionError]);

  return (
    <>
      {editModalOpen && (
        <EditOrderRequest setOpen={setEditModalOpen} itemData={order} />
      )}

      <div
        className="fixed inset-0 z-[1000] flex justify-end bg-black bg-opacity-60"
        onClick={handleClose}
      >
        <div
          className="w-full max-w-4xl h-full bg-gray-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <header className="p-4 border-b bg-white">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-4">
                <img
                  src="/images/jodi-logo.png"
                  alt="JODI Logo"
                  className="h-12"
                />
                <div>
                  <h2 className="text-lg font-bold text-red-600 uppercase">
                    {order?.title || "Material Requisition Order Form"}
                  </h2>
                  <p className="text-sm text-gray-500 font-medium">
                    Request #: {order?.so_req_no}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-gray-500 hover:text-gray-800 text-2xl"
              >
                ×
              </button>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto p-6">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              {/* --- General Details Grid --- */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 pb-6 border-b">
                <DetailItem
                  label="Date of Request"
                  value={formatDate(order?.createdAt)}
                />
                <DetailItem
                  label="Date Required"
                  value={formatDate(order?.due_date)}
                />
                <DetailItem
                  label="Requested By"
                  value={`${order?.requester?.firstname || ""} ${
                    order?.requester?.lastname || ""
                  }`}
                />

                <DetailItem
                  label="Department/Unit"
                  value={order?.requester?.entity?.name}
                />
                <DetailItem
                  label="Cost Center Code"
                  value={order?.requester?.entity?.naturalCode}
                />
                <DetailItem
                  label="Project"
                  value={order?.project_id?.description}
                />
                <DetailItem
                  label="Approval Manager"
                  value={`${order?.approver?.firstname || ""} ${
                    order?.approver?.lastname || ""
                  }`}
                />
                <DetailItem label="Priority" value={order?.priority} />
                <DetailItem label="Status" value={order?.status} />
                <div className="text-sm flex items-center">
                  <span className="font-semibold text-gray-600">Document:</span>
                  <button
                    onClick={() => viewDocument(order?._id)}
                    className="ml-2 flex items-center gap-1.5 text-blue-600 hover:underline text-sm font-medium"
                  >
                    <FaFilePdf /> View Attached
                  </button>
                </div>
                {order.status === "Issued" && (
                  <DetailItem
                    label="Issued By"
                    value={`${order?.issuer?.firstname || ""} ${
                      order?.issuer?.lastname || ""
                    }`}
                  />
                )}
              </div>

              {/* --- Items Table --- */}
              <div className="mt-6">
                <h3 className="text-md font-semibold text-gray-800 mb-3">
                  Order Items
                </h3>
                <div className="overflow-x-auto border rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">
                          #
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">
                          Item Description
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">
                          Part/Code
                        </th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-600 uppercase">
                          Qty
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">
                          Comments
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {order?.items?.map((item, index) => (
                        <tr key={item._id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800 font-medium">
                            {item?.product_id?.description}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item?.product_id?.pat_number ||
                              item?.product_id?.code}
                          </td>
                          <td className="px-4 py-3 text-sm text-center text-gray-800 font-bold">
                            {item?.quantity}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 italic">
                            {item?.comment || "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* --- Justification & Comments --- */}
              <div className="grid md:grid-cols-2 gap-6 mt-6">
                <div>
                  <h4 className="text-md font-semibold text-gray-800 mb-2">
                    Requester's Justification
                  </h4>
                  <p className="text-sm text-gray-700 bg-gray-100 p-3 rounded-md min-h-[60px]">
                    {order?.description || "No justification provided."}
                  </p>
                </div>
                <div>
                  <h4 className="text-md font-semibold text-gray-800 mb-2">
                    Approver's Comments
                  </h4>
                  <p className="text-sm text-gray-700 bg-red-50 border-l-4 border-red-400 p-3 rounded-md min-h-[60px]">
                    {order?.approval_comment ||
                      "No comments from approver yet."}
                  </p>
                </div>
              </div>

              {/* --- Items Table --- */}
              <div className="mt-6 pt-6 border-t border-t-black"
              hidden={order.status !=="Issued"}
              >
                <h3 className="text-md font-semibold text-gray-800 mb-3">
                  Issuance Status
                </h3>
                <div className="overflow-x-auto border rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">
                          #
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">
                          Item Description
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">
                          Part/Code 
                        </th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-600 uppercase">
                          Qty Issued
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">
                          Issuer's Comments
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 uppercase">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {order?.items?.map((item, index) => (
                        <tr key={item._id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800 font-medium">
                            {item?.product_id?.description}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {item?.product_id?.pat_number ||
                              item?.product_id?.code}
                          </td>
                          <td className="px-4 py-3 text-sm text-center text-gray-800 font-bold">
                            {item?.issued_quantity}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 italic">
                            {item?.issuance_comment || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 italic">
                            {item?.issue_status || "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </main>

          {/* Footer Actions */}
          <footer className="p-4 bg-white border-t flex justify-between items-center">
            <div className="p-4 bg-white border-t flex items-center gap-3">
              {/* Deny Button - RED */}
              <button
                type="button"
                className="flex items-center gap-2 px-6 py-2 border border-red-300 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => handleDecisionMaking("Denied", order?._id)}
                disabled={order?.status !== "Pending"}
                hidden={!employee.is_head}
              >
                <FaThumbsUp />
                Deny
              </button>

              {/* Approve Button - BLUE */}
              <button
                type="button"
                className="flex items-center gap-2 px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => handleDecisionMaking("Approved", order?._id)}
                disabled={order?.status !== "Pending"}
                hidden={!employee.is_head}
              >
                <FaThumbsUp /> Approve
              </button>
            </div>

            <div className="p-4 bg-white border-t flex items-center gap-3">
              <button
                type="button"
                className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="flex items-center gap-2 px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setEditModalOpen(true)}
                disabled={order?.status !== "Pending"}
              >
                <FaEdit /> Edit Request
              </button>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
};

export default OrderDetails;
// import Swal from "sweetalert2";
// import { formatDate, formatDate2 } from "@/utils/helperFunction";
// import { AiOutlineFilePdf } from "react-icons/ai";
// import axios from "axios";
// import { useEffect, useState } from "react";
// import { FaEdit } from "react-icons/fa";
// import EditOrderRequest from "./EditOrderRequest";
// EditOrderRequest;

// const OrderDetails = ({ order, setOpen, refetch }: any) => {
//   const [edit, setEdit] = useState(false);

//   console.log("order", order);

//   // console.log("order items", order);

//   const [approve_line_items, setApproveLineItems] = useState([]);

//   // Initialize state with item IDs
//   useEffect(() => {
//     const initialApprovedItems = order?.items
//       .filter((item) => item.approved)
//       .map((item) => item._id);
//     setApproveLineItems(initialApprovedItems);
//   }, [order]);

//   const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
//     if (e.target === e.currentTarget) {
//       // setOrder()
//       setOpen(false);
//     }
//   };

//   const viewDocument = async (id) => {
//     try {
//       const response = await axios.get(
//         `${
//           import.meta.env.VITE_PUBLIC_SERVER_URI_INVENTORY
//         }/catalog/purchase/request/documents?id=${id}`,
//         { withCredentials: true }
//       );

//       const documents = response?.data?.data;

//       if (documents && documents.length > 0) {
//         let delay = 0;

//         documents.forEach((doc, index) => {
//           const { base64, mimeType } = doc;

//           if (base64) {
//             try {
//               // Check if base64 includes a data URL prefix and remove it if necessary
//               let base64Data = base64;
//               if (base64.includes(",")) {
//                 base64Data = base64.split(",")[1];
//               }

//               // Sanitize base64 string by removing invalid characters
//               const sanitizedBase64 = base64Data.replace(
//                 /[^A-Za-z0-9+/=]/g,
//                 ""
//               );

//               // Ensure the base64 string length is a multiple of 4 (for correct padding)
//               const paddedBase64 = sanitizedBase64.padEnd(
//                 Math.ceil(sanitizedBase64.length / 4) * 4,
//                 "="
//               );

//               // Convert base64 to binary data
//               const byteCharacters = atob(paddedBase64);
//               const byteNumbers = new Array(byteCharacters.length);
//               for (let i = 0; i < byteCharacters.length; i++) {
//                 byteNumbers[i] = byteCharacters.charCodeAt(i);
//               }
//               const byteArray = new Uint8Array(byteNumbers);

//               // Create a Blob and open the document
//               const blob = new Blob([byteArray], {
//                 type: mimeType || "application/pdf",
//               });
//               const blobUrl = URL.createObjectURL(blob);

//               // Add a small delay between opening documents
//               setTimeout(() => {
//                 window.open(
//                   blobUrl,
//                   "DocumentPopup" + index,
//                   "width=800,height=900,scrollbars=yes,resizable=yes"
//                 );
//                 // Cleanup Blob URL
//                 setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
//               }, delay);

//               // Increment delay for the next document
//               delay += 500; // 500ms delay between popups
//             } catch (decodeError) {
//               console.error(
//                 `Failed to process document ${doc.id}:`,
//                 decodeError
//               );
//               Swal.fire({
//                 title: "Invalid Document",
//                 text: `The document ${doc.id} could not be opened due to encoding issues.`,
//                 icon: "warning",
//                 confirmButtonColor: "#727cf5",
//                 showConfirmButton: true,
//               });
//             }
//           } else {
//             console.warn(
//               `Document content for ${doc.id || "unknown"} is missing.`
//             );
//           }
//         });
//       } else {
//         Swal.fire({
//           title: "No Documents",
//           text: "No documents are available for this requisition.",
//           icon: "info",
//           confirmButtonColor: "#727cf5",
//           showConfirmButton: true,
//         });
//       }
//     } catch (error) {
//       Swal.fire({
//         title: "Oops...",
//         text: error?.response?.data?.error
//           ? error?.response?.data?.error
//           : "Something went wrong!",
//         icon: "error",
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       });
//       console.error("Failed to fetch document content:", error);
//     }
//   };

//   return (
//     <>
//       {edit && <EditOrderRequest setOpen={setEdit} itemData={order} />}

//       <div
//         className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
//         onClick={handleClose}
//       >
//         <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
//           <div className="p-4">
//             <div className="flex items-center justify-center fade-in">
//               <img src="/images/jodi-logo.png" alt="" />
//             </div>
//             <h1 className="text-center text-xl text-[#000] font-extrabold my-3 uppercase">
//               Order Details
//             </h1>

//             <div className="text-black">
//               <h1 className="font-bold">General Details</h1>
//               <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
//                 {/* Left Column */}
//                 <div className="space-y-4">
//                   <p className="text-sm">
//                     <span className="font-semibold text-black bg-amber-100">
//                       PR NO:
//                     </span>{" "}
//                     <span className="bg-amber-100">{order?.po_req_no}</span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">Date:</span>{" "}
//                     <span className="">{formatDate(new Date())}</span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">Status:</span>{" "}
//                     <span className="">{order?.status || "-"}</span>
//                   </p>

//                   <p className="text-sm">
//                     <span className="font-semibold text-black bg-amber-100">
//                       Project:
//                     </span>{" "}
//                     <span className="bg-amber-100">
//                       {order?.project_id?.project_code == "JPROJ-001"
//                         ? "Global Inventory"
//                         : `${order?.project_id?.description} - ${order?.project_id?.project_code}`}
//                     </span>
//                   </p>
//                   <p className="text-sm" title={order.description}>
//                     <span className="font-semibold text-black">Reason:</span>{" "}
//                     <span className="">{order?.description || "-"}</span>
//                   </p>

//                   <p className="text-sm" title={order.description}>
//                     <span className="font-semibold text-black">Comment:</span>{" "}
//                     <span className="">{order?.comments || "-"}</span>
//                   </p>
//                 </div>

//                 {/* Right Column */}
//                 <div className="space-y-4">
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">
//                       Requested By:
//                     </span>{" "}
//                     <span className="">
//                       {order?.created_by?.firstname +
//                         " " +
//                         order?.created_by?.lastname || "-"}
//                     </span>
//                   </p>

//                   <p className="text-sm">
//                     <span className="font-semibold text-black">
//                       Priority Level:
//                     </span>{" "}
//                     <span className="">{order?.priority || "-"}</span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">Due Date:</span>{" "}
//                     <span className="">{formatDate2(order?.due_date)}</span>
//                   </p>
//                   <p className="text-sm flex gap-2">
//                     <span className="font-semibold text-black">
//                       Attached Doc:
//                     </span>{" "}
//                     <span className="flex items-center justify-center gap-4">
//                       <span
//                         className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
//                         title="View Document"
//                         onClick={() => viewDocument(order?._id)}
//                       >
//                         <AiOutlineFilePdf size={14} /> Docs
//                       </span>
//                     </span>
//                   </p>
//                 </div>
//               </section>

//               <br />

//               <div>
//                 <div className="flex items-center justify-between pr-4 py-2">
//                   <h1 className="font-bold">Line item(s)</h1>
//                   <button
//                     className="bg-amber-600 disabled:bg-amber-200 disabled:pointer-events-none px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white cursor-pointer"
//                     title="View Document"
//                     onClick={() => setEdit(true)}
//                     disabled={order?.status !== "Pending"}
//                   >
//                     <FaEdit size={14} /> Edit
//                   </button>
//                 </div>

//                 <table className="min-w-full divide-y divide-gray-200 border rounded-lg overflow-hidden">
//                   <thead className="bg-gray-50">
//                     <tr>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Item Details
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Stock & Pricing
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Status
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody className="bg-white divide-y divide-gray-200">
//                     {order?.items &&
//                       order?.items?.map((item, i) => (
//                         <tr
//                           key={i}
//                           className={`hover:bg-gray-50 ${
//                             item.approved
//                               ? "border-l-4 border-l-green-500"
//                               : item.approved == null
//                               ? ""
//                               : "border-l-4 !border-l-red-500"
//                           }`}
//                         >
//                           <td className="px-6 py-4">
//                             <div className="space-y-2">
//                               <p className="text-sm">
//                                 <span className="font-semibold text-black">
//                                   Item Name:{" "}
//                                 </span>
//                                 <span>{item?.product_id?.description}</span>
//                               </p>
//                               <p className="text-sm">
//                                 <span className="font-semibold text-black">
//                                   Item Code:{" "}
//                                 </span>
//                                 <span>{item?.product_id?.code}</span>
//                               </p>
//                             </div>
//                           </td>
//                           <td className="px-6 py-4">
//                             <div className="space-y-2">
//                               <p className="text-sm">
//                                 <span className="font-semibold text-black">
//                                   Part Number:{" "}
//                                 </span>
//                                 <span>{item?.product_id?.pat_number}</span>
//                               </p>
//                               <p className="text-sm">
//                                 <span className="font-semibold text-black">
//                                   Quantity Ordered:{" "}
//                                 </span>
//                                 <span>{item?.quantity}</span>
//                               </p>
//                             </div>
//                           </td>
//                           <td className="px-6 py-4 text-right">
//                             {order.status === "Denied" && (
//                               <span className="text-red-500 text-xs font-bold">
//                                 Denied
//                               </span>
//                             )}
//                           </td>
//                         </tr>
//                       ))}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default OrderDetails;
