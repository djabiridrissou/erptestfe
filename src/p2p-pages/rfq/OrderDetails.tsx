import {  useMemo, useState } from "react";
import {
  formatDate,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { AiOutlineFilePdf } from "react-icons/ai";
import axios from "axios";
import RfqPreview from "./RfqPreview";
import { Modal } from "antd";

function formatApproverNames(approvers) {
  if (!Array.isArray(approvers)) return "Not Specified";

  return (
    approvers
      .map((approver) => `${approver.firstname} ${approver.lastname}`)
      .join(", ") || "Not Specified"
  );
}

const OrderDetails = ({ order, setOpen, refetch }: any) => {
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

  const [selectedItemIds, setSelectedItemIds] = useState(new Set());

  const [isRfqModalOpen, setIsRfqModalOpen] = useState(false);

  const selectedItems = useMemo(() => {
    return order.items.filter((item) => selectedItemIds.has(item._id));
  }, [order.items, selectedItemIds]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      // Select all items
      const allItemIds = new Set(order.items.map((item) => item._id));
      setSelectedItemIds(allItemIds);
    } else {
      // Deselect all items
      setSelectedItemIds(new Set());
    }
  };

  const handleSelectItem = (itemId) => {
    setSelectedItemIds((prevSelectedIds) => {
      const newSelectedIds = new Set(prevSelectedIds);
      if (newSelectedIds.has(itemId)) {
        newSelectedIds.delete(itemId);
      } else {
        newSelectedIds.add(itemId);
      }
      return newSelectedIds;
    });
  };

  const allItemsSelected =
    selectedItemIds.size > 0 && selectedItemIds.size === order?.items?.length;

    console.log("selectedItems",selectedItems)

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <Modal
        width={"70%"}
        open={isRfqModalOpen}
        onCancel={() => setIsRfqModalOpen(false)}
        footer={null}
      >
        <RfqPreview rfqData={selectedItems} validator={order?.validated_by} />
      </Modal>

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
                  <span className="font-semibold text-black">
                    Estimated Amount:
                  </span>{" "}
                  <span className="">${formatNumber(order?.total_amount)}</span>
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
                <p className="text-sm" title={order.description}>
                  <span className="font-semibold text-black">Reason:</span>{" "}
                  <span className="">{order?.description || "-"}</span>
                </p>
                <p className="text-sm" title={order.description}>
                  <span className="font-semibold text-black">Comment:</span>{" "}
                  <span className="">{order?.comments || "-"}</span>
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
                  <span className="font-semibold text-black">
                    In Attention of:
                  </span>{" "}
                  <span className="">
                    {formatApproverNames(order?.approvers)}
                  </span>
                </p>
                <p className="text-sm" hidden={!order?.validated_by}>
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

            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl font-bold">Line Items</h1>
              <button
                onClick={() => setIsRfqModalOpen(true)}
                disabled={selectedItemIds.size === 0}
                className="px-4 py-2 bg-blue-600 text-white rounded-md font-semibold shadow-md disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
              >
                Create RFQ from Selection ({selectedItemIds.size})
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 w-10 text-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4"
                        checked={allItemsSelected}
                        onChange={handleSelectAll}
                      />
                    </th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-600">
                      Description
                    </th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-600">
                      UOM
                    </th>
                    <th className="px-4 py-2 text-right font-semibold text-gray-600">
                      Qty Ordered
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {order?.items?.map((item) => (
                    <tr
                      key={item._id}
                      className={
                        selectedItemIds.has(item._id) ? "bg-blue-50" : ""
                      }
                    >
                      <td className="p-2 text-center border-l">
                        <input
                          type="checkbox"
                          className="h-4 w-4"
                          checked={selectedItemIds.has(item._id)}
                          onChange={() => handleSelectItem(item._id)}
                        />
                      </td>
                      <td className="px-4 py-2 border-l">
                        <p className="font-medium text-gray-800">
                          {item?.product_id?.description}
                        </p>
                        <div className="flex gap-4">
                          <p className="text-xs font-mono italic font-bold">
                            Code: {item?.product_id?.code}
                          </p>
                          <p className="text-xs font-mono italic font-bold">
                            Part No: {item?.product_id?.pat_number}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-left border-l">
                        {item?.product_id?.unit_of_measure}
                      </td>
                      <td className="px-4 py-2 text-right border-l border-r">
                        {item?.quantity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="hidden">
              <h1 className="font-bold">Line item</h1>
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold text-gray-600">
                      Description
                    </th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-600">
                      UOM
                    </th>
                    <th className="px-4 py-2 text-right font-semibold text-gray-600">
                      Qty Ordered
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {order?.items?.map((item) => (
                    <tr key={item._id}>
                      <td className="px-4 py-2 border">
                        <p className="font-medium text-gray-800">
                          {item?.product_id?.description}
                        </p>
                        <div className="flex gap-4">
                          <p className="text-xs font-mono italic font-bold">
                            Code: {item?.product_id?.code}
                          </p>
                          <p className="text-xs font-mono italic font-bold">
                            Part No: {item?.product_id?.pat_number}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-left border">
                        {item?.product_id?.unit_of_measure}
                      </td>
                      <td className="px-4 py-2 text-right border">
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
