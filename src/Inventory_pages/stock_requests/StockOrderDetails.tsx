import Swal from "sweetalert2";
import { formatDate } from "@/utils/helperFunction";
import axios from "axios";
import { useState } from "react";
import { FaEdit, FaFilePdf } from "react-icons/fa";
import IssueOrderedItems from "./IssueOrderedItems";

// Helper component for displaying key-value pairs
const DetailItem = ({ label, value, fullWidth = false }) => (
  <div className={`text-sm ${fullWidth ? "col-span-2" : ""}`}>
    <span className="font-semibold text-gray-600">{label}:</span>
    <span className="ml-2 text-gray-800">{value || "N/A"}</span>
  </div>
);

const StockOrderDetails = ({ order, setOpen, refetch }: any) => {
  const [issueModalOpen, setIssueModalOpen] = useState(false);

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
        }/catalog/stock-requests/documents?id=${id}`,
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

  return (
    <>
      {issueModalOpen && (
        <IssueOrderedItems
          setOpen={setIssueModalOpen}
          order={order}
          refetch={refetch}
        />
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
                          Part #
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
                          <td className="px-4 py-2 text-sm text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800 font-medium">
                            {item?.product_id?.description}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-600">
                            {item?.product_id?.pat_number ||
                              item?.product_id?.code}
                          </td>
                          <td className="px-4 py-2 text-sm text-center text-gray-800 font-bold">
                            {item?.quantity}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-600 italic">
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
            <div className="p-4 bg-white border-t flex items-center gap-3"></div>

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
                onClick={() => setIssueModalOpen(true)}
                // disabled={order?.status !== "Pending"}
              >
                <FaEdit /> Process
              </button>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
};

export default StockOrderDetails;
