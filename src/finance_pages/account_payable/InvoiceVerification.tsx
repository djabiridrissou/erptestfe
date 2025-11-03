import { AiOutlineFilePdf, AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useState, useEffect } from "react";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { formatDate2, formatNumber } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import axios from "axios";
import { FaThumbsDown, FaThumbsUp } from "react-icons/fa";
import {
  useFetchBillsQuery,
  useApproveBillMutation,
} from "../../redux/features/finance/accounts_payable";
import InvoiceDetails from "./InvoiceDetails";
import InvoiceDetails2 from "./InvoiceDetails2";
import { useFetchSuppliersQuery } from "@/redux/features/finance/suppliers";
import { Select } from "antd";
const { Option } = Select;


const InvoiceVerification = () => {
  PageTitle("Invoice Verification | AP");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [supplier_id, setSupplier_id] = useState<string | null>(null);
  const [view, setView] = useState(false);
  const [invoice, setInvoice] = useState({});

  const handleViewDetails = async (order) => {
    setView(true);
    setInvoice(order);
  };

  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const { data: billData, refetch } = useFetchBillsQuery({
    page,
    limit,
    searchTerm,
    sortOrder: "desc",
    sortField: "createdAt",
    status: "Waiting Approval",
    supplier_id: supplier_id ?? "",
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
        <InvoiceDetails2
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
          <div className="flex gap-2 relative w-[60%] max-md:w-[55%] max-md:flex-col">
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
          

            <Select
              id="supplier_id"
              showSearch
              value={supplier_id}
              onChange={(value) => setSupplier_id(value)}
              className="w-full"
              placeholder="Filter by supplier"
              optionFilterProp="children"
              allowClear
            >
              {suppliersData?.data?.map((item: any, i: number) => (
                <Option key={i} value={item._id}>
                  {item.name}
                </Option>
              ))}
            </Select>
          </div>
        </div>
        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>#</th>
                <th className={`${styles.th} border`}>No</th>
                <th className={`${styles.wide_tb_th} border`}>Invoice No</th>
                <th className={`${styles.wide_tb_th} border`}>Invoice Date</th>
                {/* <th className={`${styles.wide_tb_th} border`}>PO No</th> */}
                <th className={`${styles.wide_tb_th} border`}>GR No</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Total Inv. Amount
                </th>
                <th className={`${styles.th} border font-extrabold`}>CY</th>
                <th className={`${styles.wide_tb_th} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th} border`}>Status</th>
                {/* <th className={`${styles.wide_tb_th} border`}>Created At</th>
                <th className={`${styles.wide_tb_th} border`}>Updated At</th> */}
                {/* <th className={`${styles.th} text-center`}>Actions</th> */}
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
                      {item?.invoice_no}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item.supplier_invoice_no}
                    >
                      {item?.supplier_invoice_no}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item.supplier_invoice_date}
                    >
                      {formatDate2(item?.supplier_invoice_date)}
                    </td>
                    {/* <td
                    onClick={() => handleViewDetails(item)}
                    className={`${styles.td} border`}
                    title={item?.po_id?.po_no}
                  >
                    {item?.po_id?.po_no}
                  </td> */}
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item?.pr_id?.gr_no}
                    >
                      {item?.pr_id?.gr_no}
                    </td>
                    <td className={`${styles.td} border truncate-25`}>
                      {formatNumber(item?.gross_amount)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 bg-red-500 font-extrabold text-white`}
                    >
                      {item?.po_id?.currency}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 font-mono bg-gray-500 text-white`}
                      title={item?.supplier_id?.name}
                    >
                      {item?.supplier_id?.name ?? "-"}
                    </td>
                    {/* <td className={`${styles.td} border truncate-25`}>
                    <span className="flex items-center gap-4">
                      <span
                        className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex  items-center py-0.5 px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                        title="View Document"
                      >
                        <AiOutlineFilePdf size={14} /> Docs
                      </span>
                    </span>{" "}
                  </td> */}
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item.status}
                    >
                      {item?.status}
                    </td>
                    {/* <td
                    className={`${styles.td} border truncate-25`}
                    title={item.createdAt}
                  >
                    {formatDate2(item?.createdAt)}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.updatedAt}
                  >
                    {formatDate2(item?.updatedAt)}
                  </td> */}
                    <td className={`${styles.td} border hidden`}>
                      <span className="flex items-center gap-4">
                        <span
                          className="border bg-green-600 border-[#4caf50] text-[#fff] hover:text-[white] flex gap-2 items-center py-1 px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                          title="Approve"
                          onClick={() =>
                            handleInvoiceVerification(true, item?._id)
                          }
                        >
                          <FaThumbsUp size={14} /> Approve
                        </span>
                        <span
                          className="border bg-red-600 border-red-500 text-[#fff] hover:text-[white] flex gap-2 items-center py-1 px-3 rounded-full hover:bg-red-500 transition-all duration-300 cursor-pointer"
                          title="Approve"
                          onClick={() =>
                            handleInvoiceVerification(false, item?._id)
                          }
                        >
                          <FaThumbsDown size={14} /> Discrepant
                        </span>
                      </span>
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
