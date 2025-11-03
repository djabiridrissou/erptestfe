import { useEffect, useState } from "react";
import {
  formatDate,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { AiOutlineFilePdf } from "react-icons/ai";
import axios from "axios";
import { Tooltip } from "react-tooltip";

const OrderDetails = ({ order, setOpen, refetch }: any) => {
  const [approve_line_items, setApproveLineItems] = useState([]);

  console.log("order",order)

  useEffect(() => {
    const initialApprovedItems = order?.items
      .filter((item) => item.approved)
      .map((item) => item._id);
    // console.log("initialApprovedItems", initialApprovedItems);
    setApproveLineItems(initialApprovedItems);
  }, [order]);

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_INVENTORY
        }/catalog/purchase/request/documents?id=${id}`,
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

  const handleCheckboxChange = (itemId) => {
    setApproveLineItems((prevState) =>
      prevState.includes(itemId)
        ? prevState.filter((id) => id !== itemId)
        : [...prevState, itemId]
    );
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
            Order Details
          </h1>

          <div className="text-black">
            <h1 className="font-bold">General Details</h1>
            <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
              {/* Left Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">PR NO:</span>{" "}
                  <span className="">{order?.po_req_no}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Date:</span>{" "}
                  <span className="">{formatDate(new Date())}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Status:</span>{" "}
                  <span className="">{order?.status || "-"}</span>
                </p>

                <p className="text-sm">
                  <span className="font-semibold text-black bg-amber-100">
                    Project:
                  </span>{" "}
                  <span className="bg-amber-100">
                    {order?.project_id?.project_code == "JPROJ-001"
                      ? "Global Inventory"
                      : `${order?.project_id?.description} - ${order?.project_id?.project_code}`}
                  </span>
                </p>
                <p
                  className="text-sm"
                  title={order.description}
                  data-tooltip-id="set-description-tooltip"
                  data-tooltip-content={order?.description}
                >
                  <span className="font-semibold text-black">Reason:</span>{" "}
                  <span className="">{order?.description || ""}</span>
                  <Tooltip id="set-description-tooltip" />
                </p>
                <p
                  className="text-sm"
                  title={order.description}
                  data-tooltip-id="set-comments-tooltip"
                  data-tooltip-content={order?.rfq_id?.comments}
                >
                  <span className="font-semibold text-black">
                    Award Comments:
                  </span>{" "}
                  <span className="">{order?.rfq_id?.comments || ""}</span>
                  <Tooltip id="set-comments-tooltip" />
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Requested By:
                  </span>{" "}
                  <span className="">
                    {order?.created_by?.firstname +
                      " " +
                      order?.created_by?.lastname || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Action By:</span>{" "}
                  <span className="">
                    {order?.validated_by?.firstname +
                      " " +
                      order?.validated_by?.lastname || "-"}
                  </span>
                </p>

                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Priority Level:
                  </span>{" "}
                  <span className="">{order?.priority || "-"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Due Date:</span>{" "}
                  <span className="">{formatDate2(order?.due_date)}</span>
                </p>
                <p className="text-sm flex gap-2">
                  <span className="font-semibold text-black">
                    Attached Doc:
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

            <br />

            {/* Items Table */}
            <h1 className="font-bold">Line item(s)</h1>
            <div className="overflow-x-auto">
              <table className="table-auto w-full border-collapse border border-gray-300">
                <thead className="bg-gray-200 text-black text-xs">
                  <tr>
                    <th className="border border-gray-300 px-4 py-2 text-left">
                      Code
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-left">
                      Part No
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-left">
                      Description
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-left">
                      Unit
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-right">
                      Qty Ordered
                    </th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {order?.items?.map((item, index) => (
                    <tr key={index}>
                      <td className="border border-gray-300 px-4 py-2">
                        {item?.product_id?.code}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {item?.product_id?.pat_number}
                      </td>
                      <td
                        className="border border-gray-300 px-4 py-2 truncate-25"
                        data-tooltip-id="set-description-tooltip"
                        data-tooltip-content={item?.product_id?.description}
                      >
                        {item?.product_id?.description}
                        <Tooltip id="set-description-tooltip" />
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {item?.product_id?.unit_of_measure}
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-right">
                        {item?.quantity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
