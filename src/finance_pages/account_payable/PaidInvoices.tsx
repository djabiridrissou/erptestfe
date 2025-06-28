import { AiOutlineFilePdf, AiOutlineSearch } from "react-icons/ai";
import { Modal, Pagination, Select } from "antd";
import { useState } from "react";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import {
  formatDate2,
  formatDate4,
  formatNumber,
} from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { useFetchBillsQuery } from "../../redux/features/finance/accounts_payable";
import axios from "axios";
import PaymentVoucher from "./PaymentVoucher";
import { FaFileDownload } from "react-icons/fa";
import { company } from "../../utils/generalData";
import InvoiceDetails from "./InvoiceDetails";
import InvoiceDetails2 from "./InvoiceDetails2";
import { useFetchSuppliersQuery } from "@/redux/features/finance/suppliers";
const { Option } = Select;

const PaidInvoices = () => {
  PageTitle("Paid Invoices | AP");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [supplier_id, setSupplier_id] = useState<string | null>(null);
  const [voucher, setVoucher] = useState({});
  const [showVoucher, setShowVoucer] = useState(false);
  const [invoice, setInvoice] = useState([]);

  const [view, setView] = useState(false);

  const handleViewDetails = async (order) => {
    setView(true);
    setInvoice(order);
  };

  const handleDownloadVoucher = async (order) => {
    setShowVoucer(true);
    setVoucher(order);
  };

  const handleDownloadVoucherClose = async (order) => {
    setShowVoucer(false);
    setVoucher({});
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
    status: "Paid",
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

  return (
    <>
      {view && (
        <InvoiceDetails2
          setOpen={setView}
          refetch={refetch}
          invoice={invoice}
          type="Paid"
        />
      )}
      <Modal
        width={"90%"}
        open={showVoucher}
        onCancel={handleDownloadVoucherClose}
        footer={null}
      >
        <PaymentVoucher data={voucher} company={company} />
      </Modal>
      <h1 className="text-black font-bold px-4 mt-2 text-base uppercase">
        Paid Invoices{" "}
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
                <th className={styles.th}>#</th>
                <th className={styles.wide_tb_th2}>Voucher No</th>
                <th className={`${styles.wide_tb_th} border`}>Invoice No</th>
                <th className={`${styles.wide_tb_th} border`}>Payment Date</th>
                <th className={`${styles.wide_tb_th} border`}>Paid Amount</th>
                <th className={`${styles.th} border font-extrabold`}>CY</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Payment Method
                </th>
                <th className={`${styles.th} border`}>PV</th>
                {/* <th className={`${styles.wide_tb_th} border`}>PO No</th> */}
                {/* <th className={`${styles.wide_tb_th} border`}>GR No</th> */}
                {/* <th className={`${styles.wide_tb_th} border`}>Supplier</th> */}
                {/* <th className={`${styles.wide_tb_th} border`}>Attached Doc</th> */}
                <th className={`${styles.wide_tb_th} border`}>Status</th>
                <th className={`${styles.wide_tb_th} border`}>Supplier</th>
                {/* <th className={`${styles.wide_tb_th} border`}>Notes</th> */}
                {/* <th className={`${styles.wide_tb_th} border`}>Action By</th> */}
                {/* <th className={`${styles.wide_tb_th} border`}>Role</th> */}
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
                      title={item.payment_date}
                    >
                      {formatDate4(item?.payment_date)}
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
                      className={`${styles.td} border truncate-25`}
                      title={item.payment_method}
                    >
                      {item?.payment_method}
                    </td>
                    <td className={`${styles.td} border`}>
                      <span className="flex items-center gap-4">
                        <span
                          className="border border-blue-500 text-blue-600 text-xs py-1 hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-blue-500 transition-all duration-300 cursor-pointer"
                          title="View Document"
                          onClick={() => handleDownloadVoucher(item)}
                        >
                          <FaFileDownload size={14} />
                        </span>
                      </span>
                    </td>
                    {/* <td
                      className={`${styles.td} border`}
                      title={item?.po_id?.po_no}
                    >
                      {item?.po_id?.po_no}
                    </td> */}
                    {/* <td
                      className={`${styles.td} border truncate-25`}
                      title={item?.pr_id?.gr_no}
                    >
                      {item?.pr_id?.gr_no}
                    </td> */}
                    {/* <td
                      className={`${styles.td} border truncate-25`}
                      title={item.supplier_id.name}
                    >
                      {item?.supplier_id?.name}
                    </td> */}
                    <td className={`${styles.td} border hidden`}>
                      <span className="flex items-center gap-4">
                        <span
                          className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex  items-center py-0.5 px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                          title="View Document"
                          onClick={() => viewDocument(item?._id)}
                        >
                          <AiOutlineFilePdf size={14} /> Docs
                        </span>
                      </span>{" "}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item.status}
                    >
                      {item?.status}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 font-mono bg-gray-500 text-white`}
                      title={item?.supplier_id?.name}
                    >
                      {item?.supplier_id?.name ?? "-"}
                    </td>
                    {/* <td
                      className={`${styles.td} border truncate-25`}
                      title={item.notes}
                    >
                      {item?.notes}
                    </td> */}
                    <td
                      className={`${styles.td} border truncate-25 hidden`}
                      title={
                        item?.updated_by &&
                        item?.updated_by?.firstname +
                          " " +
                          item?.updated_by?.lastname
                      }
                    >
                      {item?.updated_by &&
                        item?.updated_by?.firstname +
                          " " +
                          item?.updated_by?.lastname}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 hidden`}
                      title={item.notes}
                    >
                      {item?.updated_by?.type}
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

      {/* <PaymentVoucher/> */}
    </>
  );
};

export default PaidInvoices;
