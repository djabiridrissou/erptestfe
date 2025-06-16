import { useEffect, useState } from "react";
import {
  formatDate,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { styles } from "../../styles";
import { AiOutlineFilePdf } from "react-icons/ai";
import axios from "axios";
import { useAwardPOToSupplierMutation } from "../../redux/features/p2p/rfq";
import { FaEdit } from "react-icons/fa";
import UpdateRfq from "./UpdateRfq";
import { Tooltip } from "react-tooltip";

const RFQDeatails = ({ order, setOpen, refetch }: any) => {
  console.log("order", order);

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [rfq, setRfq] = useState([]);

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      // setOrder()
      setOpen(false);
    }
  };

  const handleEditPopUp = (user: any) => {
    setRfq(user);
    setEdit(true);
  };

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_INVENTORY
        }/rfq/documents?id=${id}`,
        { withCredentials: true }
      );

      const documents = response?.data?.data;

      if (documents && documents.length > 0) {
        const popup = window.open(
          "",
          "DocumentsPopup",
          "width=1000,height=800,scrollbars=yes,resizable=yes"
        );

        if (!popup) {
          Swal.fire({
            title: "Popup Blocked",
            text: "Your browser blocked the document popups. Please allow popups for this site.",
            icon: "warning",
            confirmButtonColor: "#727cf5",
            showConfirmButton: true,
          });
          return;
        }

        popup.document.write(
          "<html><head><title>Documents</title></head><body>"
        );
        popup.document.write("<h1>Available Documents</h1>");
        popup.document.write(
          "<div style='display: flex; flex-direction: column;'>"
        );

        documents.forEach((doc, index) => {
          const { base64, mimeType, name } = doc;

          if (base64) {
            try {
              const base64Data = base64.includes(",")
                ? base64.split(",")[1]
                : base64;
              const sanitizedBase64 = base64Data.replace(
                /[^A-Za-z0-9+/=]/g,
                ""
              );
              const paddedBase64 = sanitizedBase64.padEnd(
                Math.ceil(sanitizedBase64.length / 4) * 4,
                "="
              );

              const byteCharacters = atob(paddedBase64);
              const byteNumbers = Array.from(byteCharacters, (char) =>
                char.charCodeAt(0)
              );
              const byteArray = new Uint8Array(byteNumbers);

              const blob = new Blob([byteArray], {
                type: mimeType || "application/pdf",
              });
              const blobUrl = URL.createObjectURL(blob);

              // Create a div element to display each document as an iframe or embed element
              popup.document.write(`
                <div style="margin-bottom: 20px;">
                  <h3>${name || `Document ${index + 1}`}</h3>
                  <embed src="${blobUrl}" type="${
                mimeType || "application/pdf"
              }" width="800" height="600" />
                </div>
              `);

              // Revoke Blob URL after a while to release memory
              setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
            } catch (error) {
              console.error(`Error opening document ${doc.id}:`, error);
              popup.document.write(`
                <div>
                  <p>Error opening document ${doc.id}</p>
                </div>
              `);
            }
          } else {
            popup.document.write(`
              <div>
                <p>Missing content for document ${doc.id || "unknown"}.</p>
              </div>
            `);
          }
        });

        popup.document.write("</div></body></html>");
        popup.document.close();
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
        text: error?.response?.data?.error || "Something went wrong!",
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
  ] = useAwardPOToSupplierMutation();

  // const handleDecisionMaking = async (rfq_id) => {
  //   console.log(rfq_id);
  //   const result = await Swal.fire({
  //     title: "Award PO",
  //     text: `You are about to award PO(s) to the selected supplier(s).`,
  //     icon: "warning",
  //     showCancelButton: true,
  //     confirmButtonColor: "#28a745",
  //     cancelButtonColor: "#6b6a66",
  //     confirmButtonText: "Yes",
  //   });

  //   if (result.isConfirmed) {
  //     await makeDecision({
  //       rfq_id,
  //       comments: ""
  //     });
  //   }
  // };



  const handleDecisionMaking = async (rfq_id) => {
    console.log(rfq_id);
    
    const { value: comments } = await Swal.fire({
      title: "Award PO",
      text: `You are about to award PO(s) to the selected supplier(s).`,
      icon: "warning",
      input: "text",
      inputPlaceholder: "Enter comments (optional)",
      showCancelButton: true,
      confirmButtonColor: "#28a745",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes",
      preConfirm: (inputValue) => {
        if (!inputValue) {
          return ""; // Allow empty input
        }
        return inputValue;
      }
    });
  
    if (comments !== undefined) {  // Checks if user pressed "Yes" (not cancel)
      await makeDecision({
        rfq_id,
        comments,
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
      {edit && (
        <UpdateRfq
          setOpen={setEdit}
          refetch={refetch}
          order={order}
          supplier={rfq}
        />
      )}
      <div
        className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
        onClick={handleClose}
      >
        <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[80%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
          <div className="p-4">
            <div className="flex items-center justify-center fade-in">
              <img src="/images/jodi-logo.png" alt="" />
            </div>
            <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
              Review and Evaluate RFQ Responses
            </h1>

            <div className="text-black">
              <h1 className="font-bold">General Details</h1>
              <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                {/* Left Column */}
                <div className="space-y-4">
                <p className="text-sm">
                    <span className="font-semibold text-black">RFQ NO:</span>{" "}
                    <span className="">{order?.rfq_no}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">PR NO:</span>{" "}
                    <span className="">{order?.po_req_no}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Date:</span>{" "}
                    <span className="">{formatDate(order.createdAt)}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Status:</span>{" "}
                    <span className="">{order?.status || "-"}</span>
                  </p>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Priority Level:
                    </span>{" "}
                    <span className="">
                      {order?.po_req_id?.priority || "-"}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Due Date:</span>{" "}
                    <span className="">
                      {formatDate2(order?.po_req_id?.due_date)}
                    </span>
                  </p>
                  <p className="text-sm flex gap-2">
                    <span className="font-semibold text-black">
                      Attached RFQ DOCs:
                    </span>{" "}
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                        title="View Document"
                        onClick={() => viewDocument(order?._id)}
                      >
                        <AiOutlineFilePdf size={14} /> Docs
                      </span>
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Comment:</span>{" "}
                    <span className="">{order?.comments || "-"}</span>
                  </p>
                </div>
              </section>

              <br />

              <h1 className="font-bold">Line Item(s)</h1>
              {order?.po_req_id?.items &&
                order?.po_req_id?.items?.map((item, i) => (
                  <section
                    className=" gridgrid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm hidden"
                    key={i}
                  >
                    {/* Left Column */}
                    <div className="space-y-4">
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Item Name:
                        </span>{" "}
                        <span className="">
                          {item?.product_id?.description}
                        </span>
                      </p>

                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Item Code:
                        </span>{" "}
                        <span className="">{item?.product_id?.code}</span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Part Number:
                        </span>{" "}
                        <span className="">{item?.product_id?.pat_number}</span>
                      </p>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Unit of Measure:
                        </span>{" "}
                        <span className="">
                          {item?.product_id?.unit_of_measure}
                        </span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Quantity Ordered:
                        </span>{" "}
                        <span className="">{item?.quantity}</span>{" "}
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Average Unit Price:
                        </span>{" "}
                        <span className="">
                          ${formatNumber(item?.product_id?.average_price)}
                        </span>{" "}
                      </p>

                      <p className="text-sm flex gap-2">
                        <span className="font-semibold text-black">
                          Attached RFQ DOC:
                        </span>{" "}
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                            title="View Document"
                            onClick={() => viewDocument(order?._id)}
                          >
                            <AiOutlineFilePdf size={14} /> Docs
                          </span>
                        </span>
                      </p>
                    </div>
                  </section>
                ))}

              <div className="max-h-[50vh] overflow-y-auto bg-white rounded-sm shadow-sm">
                <table className={`${styles.table} border-collapse`}>
                  <thead
                    className={`${styles.thead} text-xs bg-gray-900 text-white`}
                  >
                    <tr>
                      <th className={`${styles.th} border text-right`}>
                        Action
                      </th>
                      <th className={styles.th}>No</th>
                      <th className={`${styles.wide_tb_th} border`}>
                        Item Name
                      </th>
                      <th className={`${styles.wide_tb_th2} border`}>
                        Part No
                      </th>
                      <th className={`${styles.wide_tb_th2} border`}>
                        Item Code
                      </th>
                      <th className={`${styles.wide_tb_th} border`}>
                        Supplier
                      </th>
                      <th className={`${styles.wide_tb_th2} border text-right`}>
                        U.P.
                      </th>
                      <th className={`${styles.wide_tb_th2} border`}>
                        CY
                      </th>
                      <th className={`${styles.wide_tb_th2} border text-center`}>
                        Lead Time
                      </th>
                      <th className={`${styles.wide_tb_th2} border `}>
                        Comment
                      </th>
                    </tr>
                  </thead>
                  <tbody className="text-xs">
                    {order && order?.suppliers?.length > 0 ? (
                      order?.suppliers?.map((supplier, index) => (
                        <tr
                          key={index}
                          className={`${
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          } hover:bg-gray-100 hover:cursor-pointer `}
                        >
                          <td className={`${styles.td} border truncate-25`}>
                            <span className="flex items-center gap-4">
                              <button
                                className="border border-blue-500 text-blue-500 disabled:text-blue-300 disabled:pointer-events-none hover:text-white flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-blue-500 transition-all duration-300 cursor-pointer"
                                title="Edit"
                                onClick={() => handleEditPopUp(supplier)}
                                disabled={order?.is_finalized}
                              >
                                <FaEdit size={14} className="" />
                              </button>
                              {/* <button
                                className={`${"bg-blue-700"} bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white disabled:bg-blue-200`}
                                title="Award PO"
                                disabled={supplier.choosen}
                                onClick={() =>
                                  handleDecisionMaking(
                                    true,
                                    order._id,
                                    index,
                                    supplier.supplier_id.name
                                  )
                                }
                              >
                                [Award PO]
                              </button> */}
                            </span>
                          </td>
                          <td className={`${styles.td} border`}>{index + 1}</td>
                          <td
                            className={`${styles.td} border truncate-25`}
                            data-tooltip-id="set-description-tooltip"
                            data-tooltip-content={
                              supplier?.product_id?.description
                            }
                          >
                            {supplier?.product_id?.description}
                            <Tooltip id="set-description-tooltip" />
                          </td>
                          <td
                            className={`${styles.td} border truncate-25`}
                            data-tooltip-id="set-pat_number-tooltip"
                            data-tooltip-content={
                              supplier?.product_id?.pat_number
                            }
                          >
                            {supplier?.product_id?.pat_number}
                            <Tooltip id="set-pat_number-tooltip" />
                          </td>
                          <td
                            className={`${styles.td} border truncate-25`}
                            data-tooltip-id="set-code-tooltip"
                            data-tooltip-content={supplier?.product_id?.code}
                          >
                            {supplier?.product_id?.code}
                            <Tooltip id="set-code-tooltip" />
                          </td>
                          <td
                            className={`${styles.td} border truncate-25`}
                            data-tooltip-id="set-name-tooltip"
                            data-tooltip-content={supplier?.supplier_id?.name}
                          >
                            {supplier?.supplier_id?.name}
                            <Tooltip id="set-name-tooltip" />
                          </td>
                          <td
                            className={`${styles.td} border truncate-25 text-right`}
                            title={supplier.unit_price}
                          >
                            {formatNumber(supplier?.unit_price)}
                          </td>
                          <td
                            className={`${styles.td} border truncate-25`}
                            title={supplier?.supplier_id?.currency}
                          >
                            {supplier?.supplier_id?.currency}
                          </td>
                          <td
                            className={`${styles.td} border truncate-25 text-center`}
                            title={supplier.lead_time}
                          >
                            {supplier?.lead_time + " d"}
                          </td>
                          <td
                            className={`${styles.td} border truncate-25`}
                            title={supplier.comments}
                            data-tooltip-id="set-comments-tooltip"
                            data-tooltip-content={supplier?.comments}
                          >
                            {supplier?.comments}
                            <Tooltip id="set-comments-tooltip" />
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          className="text-center py-4 text-red-500 font-bold"
                          colSpan={9}
                        >
                          No data
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-center mt-5">
                <button
                  className={`${"bg-blue-700"} bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white disabled:bg-blue-200`}
                  title="Award POs"
                  onClick={() => handleDecisionMaking(order._id)}
                  disabled={order?.is_finalized}
                >
                  {order?.is_finalized
                    ? "Action already taken"
                    : "Award PO(s) to the selected supplier(s)"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RFQDeatails;
