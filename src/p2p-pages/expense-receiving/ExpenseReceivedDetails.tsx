import { AiOutlineFilePdf } from "react-icons/ai";
import {  formatDate4 } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import axios from "axios";

const ReceivedDetails = ({ gr, setOpen, refetch }: any) => {
  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  console.log("gr", gr);



  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_INVENTORY
        }/catalog/expense-receive/waybills?id=${id}`,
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

  return (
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
           Expense  GR Details
          </h1>

          <div className="text-black">
            <h1 className="font-bold">General Details</h1>
            <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
              {/* Left Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">GR NO:</span>
                  <span className="">{gr?.receive_no}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">PO NO REF:</span>
                  <span className="">{gr?.req_id?.expense_req_no}</span>
                </p>

                <p className="text-sm">
                  <span className="font-semibold text-black bg-amber-100">
                    Status:
                  </span>
                  <span className="bg-amber-100">
                    {gr?.req_id?.status || "-"}
                  </span>
                </p>

                <p className="text-sm">
                  <span className="font-semibold text-black">Supplier:</span>
                  <span className="">{gr?.req_id?.supplier_id?.name || "-"}</span>
                </p>

                <p className="text-sm flex gap-2">
                  <span className="font-semibold text-black">
                    Attached Doc:
                  </span>
                  <span className="flex items-center justify-center gap-4">
                    <span
                      className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                      title="View Document"
                      onClick={() => viewDocument(gr?._id)}
                    >
                      <AiOutlineFilePdf size={14} /> Docs
                    </span>
                  </span>
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Purchased By:
                  </span>
                  <span className="">
                    {gr?.req_id?.created_by?.firstname +
                      " " +
                      gr?.req_id?.created_by?.lastname || "-"}
                  </span>
                </p>

                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Action/Validated By:
                  </span>
                  <span className="">
                    {gr?.req_id?.validated_by?.firstname +
                      " " +
                      gr?.req_id?.validated_by?.lastname || "-"}
                  </span>
                </p>

                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Received Date:
                  </span>
                  <span className="">{formatDate4(gr?.createdAt)}</span>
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
                     Cost Code
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-left">
                      Description
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-left">
                      UOM
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-right">
                      Qty Purchased
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-right">
                      Qty Received
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-right">
                      Qty Remaining
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-right">
                      Received By
                    </th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {gr?.items?.map((item, index) => (
                    <tr key={index}>
                      <td className="border border-gray-300 px-4 py-2">
                        {`${item?.cc_id?.code} ${item?.cc_id?.description}`}
                      </td>
                      <td
                        className="border border-gray-300 px-4 py-2 truncate-25"
                        title={item?.code?.description}
                      >
                        {item?.expense_item?.description}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {item?.expense_item?.uom}
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-right">
                        {item?.expense_item?.quantity}
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-right">
                        {item?.quantityReceived}
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-right">
                        {item?.remainingQuantity}
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-right">
                        {item?.received_by &&
                          item?.received_by?.firstname +
                            " " +
                            item?.received_by?.lastname}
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

export default ReceivedDetails;
