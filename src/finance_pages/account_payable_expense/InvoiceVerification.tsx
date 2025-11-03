import { AiOutlineFilePdf, AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useState, useEffect } from "react";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { formatDate2, formatNumber } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import axios from "axios";
import { FaClipboardList, FaThumbsDown, FaThumbsUp } from "react-icons/fa";
import { useApproveBillMutation } from "../../redux/features/finance/accounts_payable";
import { useFetchExpenseBillsQuery } from "../../redux/features/finance/expense_payable";
import ExpenseInvoiceDetails from "./ExpenseInvoiceDetails";

const InvoiceVerification = () => {
  PageTitle("Invoice Verification | AP");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");

  const [view, setView] = useState(false);
  const [invoice, setInvoice] = useState({});

  const handleViewDetails = async (order) => {
    setView(true);
    setInvoice(order);
  };

  const { data: billData, refetch } = useFetchExpenseBillsQuery({
    page,
    limit,
    searchTerm,
    sortOrder: "desc",
    sortField: "createdAt",
    status: "Waiting Approval",
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
        }/payment-invoice/documents?id=${id}`,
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
    verifyInvoice,
    { data: verifiedData, isSuccess: verified, error: verificationError },
  ] = useApproveBillMutation();

  const handleInvoiceVerification = async (validate, invoice_id) => {
    const result = await Swal.fire({
      title: "Confirm Invoice Verification",
      text: validate
        ? "YYou are about to verify this invoice and approve it for payment. Please note that this action cannot be undone. Ensure all details match the purchase order, goods receipt, and supplier's invoice before proceeding.."
        : "You are about to mark this invoice as discrepant due to mismatched details or errors. Please provide a note explaining the discrepancies. This action cannot be undone. Once marked as discrepant, the invoice will require further review or communication with the supplier to resolve the issues before proceeding.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: validate ? "#28a745" : "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: validate ? "Yes, Approve" : "Comfirm",
      cancelButtonText: "Cancel",
      ...(validate === false && {
        input: "textarea",
        inputPlaceholder: "Enter your note here...",
        inputValidator: (value) => {
          if (!value) {
            return "Please provide a note before proceeding.";
          }
        },
      }),
    });

    if (result.isConfirmed) {
      const note = result.value || "";

      await verifyInvoice({ invoice_id, valid: validate, comments: note });
    }
  };

  useEffect(() => {
    if (verified) {
      const message = `${verifiedData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        // timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
        }
      });
    }
    if (verificationError) {
      if ("data" in verificationError) {
        const errorData = verificationError as any;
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
  }, [verified, verificationError]);

  return (
    <>
      {view && (
        <ExpenseInvoiceDetails
          setOpen={setView}
          refetch={refetch}
          type="Verification"
          invoice={invoice}
        />
      )}
      <h1 className="text-black font-bold px-4 mt-2 text-base uppercase">
        Verify Invoices{" "}
      </h1>
      <div className="bg-white mt-5 p-4">
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-1 items-center">
            <span className="max-md:hidden">Show</span>
            <select
              name="limit"
              id="limit"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className={`text-[14px] px-[1rem] py-[0.2rem] border border-gray-400 rounded-[0.25rem] shadow-md placeholder-[#8391a2] focus:ring-[0.3px] focus:ring-gray-300 focus:border-gray-500`}
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="max-md:hidden">entries</span>
          </div>
          <div className="flex relative w-[25%] max-md:w-[55%]">
            <input
              type="text"
              name="search"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
              placeholder="Search..."
              className={`w-full px-[1rem] border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#39afd1] focus:border-transparent transition duration-200`}
            />
            <AiOutlineSearch
              size={18}
              className="absolute right-3 top-[50%] transform -translate-y-1/2 text-gray-500"
            />
          </div>
        </div>
        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>#</th>
                <th className={`${styles.wide_tb_th2} border`}>No</th>
                <th className={`${styles.wide_tb_th} border`}>Inv. No</th>
                <th className={`${styles.wide_tb_th} border`}>Due Date</th>
                <th className={`${styles.wide_tb_th} border`}>Request No</th>
                <th className={`${styles.wide_tb_th} border text-right`}>Total Amount</th>
                <th className={`${styles.th} border font-extrabold`}>CY</th>
                <th className={`${styles.wide_tb_th} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th} border`}>Status</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {billData?.data && billData?.data?.length ? (
                billData?.data?.map((item, index) => (
                  <tr
                    onClick={() => handleViewDetails(item)}
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td className={`${styles.td} border`}>
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item.invoice_no}
                    >
                      <span className="flex items-center gap-4">
                        <span
                          className={`${
                            item?.status == "Unpaid"
                              ? "bg-green-800"
                              : item?.status == "Discrepant" && "bg-red-600"
                          } bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white `}
                        >
                          <FaClipboardList className="text-[12px]" />
                          {item?.invoice_no}
                        </span>
                      </span>{" "}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item?.supplier_invoice_no}
                    >
                      {item?.supplier_invoice_no}
                    </td>

                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item.due_date}
                    >
                      {formatDate2(item?.due_date)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item?.req_id?.expense_req_no}
                    >
                      {item?.req_id?.expense_req_no}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 text-right`}
                    >
                      {formatNumber(item?.gross_amount)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 bg-red-500 font-extrabold text-white`}
                    >
                      {item?.currency}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 font-mono bg-gray-500 text-white`}
                      title={item?.req_id?.supplier_id?.name}
                    >
                      {item?.req_id?.supplier_id?.name ?? "-"}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item.status}
                    >
                      {item?.status}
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
        <div className="flex  mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={billData?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default InvoiceVerification;
