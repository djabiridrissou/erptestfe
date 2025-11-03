import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { AiOutlineFilePdf, AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useEffect, useState } from "react";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { formatDate2, formatNumber } from "../../utils/helperFunction";
import Swal from "sweetalert2";

import {
  useFetchBillsQuery,
  usePayBillMutation,
} from "../../redux/features/finance/accounts_payable";
import axios from "axios";
import TextArea from "antd/es/input/TextArea";
import { useFetchAllBankAccountsAndAssociatedCashbookQuery } from "../../redux/features/finance/banks";
import InvoiceDetails from "./InvoiceDetails";
import InvoiceDetails2 from "./InvoiceDetails2";
import { useFetchSuppliersQuery } from "@/redux/features/finance/suppliers";

const PendingPayments = () => {
  PageTitle("Pending Payments | AP");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [supplier_id, setSupplier_id] = useState<string | null>(null);
  const [pay, setPay] = useState(false);
  const [invoice, setInvoice] = useState([]);

  const [view, setView] = useState(false);

  const handleViewDetails = async (order) => {
    setView(true);
    setInvoice(order);
  };

  const handlePayNow = async (order) => {
    setPay(true);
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
    status: "Unpaid",
    supplier_id: supplier_id ?? ""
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
      {pay && <PayNow setOpen={setPay} invoice={invoice} refetch={refetch} />}

      {view && (
        <InvoiceDetails2
          setOpen={setView}
          refetch={refetch}
          type="Payments"
          invoice={invoice}
        />
      )}

      <h1 className="text-black font-bold px-4 mt-2 text-base uppercase">
        Pending Payments{" "}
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
                <th className={styles.th}>No</th>
                <th className={`${styles.wide_tb_th} border`}>Invoice No</th>
                <th className={`${styles.th} border`}>Invoice Date</th>
                {/* <th className={`${styles.wide_tb_th} border`}>PO No</th> */}
                <th className={`${styles.th} border`}>GR No</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Total Inv. Amount
                </th>
                <th className={`${styles.th} border font-extrabold`}>CY</th>
                <th className={`${styles.wide_tb_th} border`}>Supplier</th>
                {/* <th className={`${styles.wide_tb_th} border`}>Due Date</th> */}
                {/* <th className={`${styles.wide_tb_th} border`}>Supplier</th> */}
                {/* <th className={`${styles.wide_tb_th} border`}>Attached Doc</th> */}
                <th className={`${styles.wide_tb_th} border`}>Status</th>
                {/* <th className={`${styles.th} text-center border`}>Action</th> */}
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
                      title={item.createdAt}
                    >
                      {formatDate2(item?.createdAt)}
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
                    {/* <td
                    className={`${styles.td} border truncate-25`}
                    onClick={() => handleViewDetails(item)}
                  >
                    {formatDate2(item?.due_date)}
                  </td> */}
                    {/* <td
                    onClick={() => handleViewDetails(item)}
                    className={`${styles.td} border truncate-25`}
                    title={item.supplier_id.name}
                  >
                    {item?.supplier_id?.name}
                  </td> */}
                    <td className={`${styles.td} border truncate-25 hidden`}>
                      <span className="flex items-center gap-4">
                        <span
                          className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex  items-center py-0.5 px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                          title="View Document"
                          onClick={() => viewDocument(item?._id)}
                        >
                          <AiOutlineFilePdf size={14} /> Docs
                        </span>
                      </span>
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item.status}
                    >
                      {item?.status}
                    </td>
                    <td className={`${styles.td} border truncate-25 hidden`}>
                      <button
                        onClick={() => handlePayNow(item)}
                        className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-2 rounded focus:outline-none focus:shadow-outline transition duration-300 ease-in-out `}
                      >
                        Pay Now
                      </button>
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

const schema = Yup.object().shape({
  payment_date: Yup.date().required("Payment date is required"),
  payment_method: Yup.string().required("Payment method is required."),
  debit_account: Yup.string().required("Debit account number is required."),
  doc: Yup.mixed()
    .nullable()
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, .jpeg or .png file",
      (values: any) => {
        if (!values || values.length === 0) return true;

        for (const value of values) {
          if (!value || !value.type) return false;

          if (
            ![
              "application/pdf",
              "image/jpeg",
              "image/png",
              "image/jpg",
            ].includes(value.type)
          ) {
            return false;
          }
        }
        return true;
      }
    ),
});

const PayNow = ({ invoice, setOpen, refetch }) => {
  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const { data: bankAccountsData } =
    useFetchAllBankAccountsAndAssociatedCashbookQuery({
      page: 1,
      limit: -1,
      searchTerm: "",
      sortField: "createdAt",
      sortOrder: "desc",
    });

  const [makePayment, { data, isSuccess, isLoading, error }] =
    usePayBillMutation();

  const formik = useFormik({
    initialValues: {
      payment_method: "",
      payment_date: "",
      debit_account: "",
      reference_number: "",
      doc: [],
      notes: "",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const formData = new FormData();

      values.doc.forEach((file: File) => {
        formData.append("files", file);
      });

      formData.append("payment_method", values.payment_method);
      formData.append("payment_date", values.payment_date);
      formData.append("debit_account", values.debit_account);
      formData.append("reference_number", values.reference_number.toString());
      formData.append("notes", values.notes);
      formData.append("invoice_id", invoice._id);

      Swal.fire({
        title: "Confirm Invoice Payment?",
        text: "You are about to process payment for this invoice. This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, proceed with payment",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await makePayment(formData);
        }
      });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          setOpen(false);
          refetch();
        }
      });
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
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
  }, [isSuccess, error]);

  const { errors, touched, values, setValues, handleChange, handleSubmit } =
    formik;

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

          <h1 className="text-center text-xl text-[#000] font-extrabold my-3">
            PAYMENT FORM
          </h1>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="" className={`${styles.label}`}>
                  Invoice Number
                </label>
                <Input
                  type="text"
                  value={invoice.supplier_invoice_no}
                  onChange={handleChange}
                  placeholder="Ex. IORQ386861"
                  disabled
                />
              </div>

              <div className="w-1/2">
                <label htmlFor="gross_amount" className={`${styles.label}`}>
                  Payment Amount ($)
                </label>
                <Input
                  type="text"
                  value={invoice.gross_amount}
                  onChange={handleChange}
                  disabled
                />
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="Priority Level" className={`${styles.label}`}>
                  Payment Method <span className="text-[red]">*</span>
                </label>
                <Select
                  id="payment_method"
                  showSearch
                  value={values.payment_method}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      payment_method: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select Priority Level"
                  optionFilterProp="children"
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  <Option value="Bank Transfer" label="choose">
                    Bank Transfer
                  </Option>
                  <Option value="Check" label="choose">
                    Cheque
                  </Option>
                  {/* <Option value="Cash" label="choose">
                    Cash
                  </Option> */}
                </Select>
                {errors.payment_method && touched.payment_method && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.payment_method}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label htmlFor="payment_date" className={styles.label}>
                  Payment Date <span className="text-[red]">*</span>
                </label>
                <input
                  type="date"
                  id="payment_date"
                  className={`${styles.input} !py-[2px] !mt-0 text-[#6c757d] ${
                    errors.payment_date &&
                    touched.payment_date &&
                    "border-red-500"
                  }`}
                  value={values.payment_date}
                  onChange={handleChange}
                />
                {errors.payment_date && touched.payment_date && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.payment_date}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="type" className={`${styles.label}`}>
                  Debit Account <span className="text-[red]">*</span>
                </label>
                <Select
                  id="parent_cost_item"
                  showSearch
                  value={values.debit_account}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      debit_account: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select Debit Account E.g Access Bank	"
                  optionFilterProp="children"
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  {bankAccountsData?.data &&
                    bankAccountsData?.data.map((item: any, i: number) => (
                      <Option
                        key={i}
                        value={item?._id}
                        label={`${item?.coa_id?.description}`}
                      >
                        {item?.coa_id?.description}
                      </Option>
                    ))}
                </Select>
                {errors.debit_account && touched.debit_account && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.debit_account}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="reference_number" className={`${styles.label}`}>
                  Reference Number
                </label>
                <Input
                  type="text"
                  id="reference_number"
                  value={values.reference_number}
                  onChange={handleChange}
                  placeholder="Ex. IORQ386861"
                />
                {errors.reference_number && touched.reference_number && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.reference_number}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="doc" className={`${styles.label}`}>
                  Supporting Document (pdf/image)
                </label>
                <input
                  type="file"
                  id="doc"
                  multiple
                  onChange={(event: any) => {
                    const files = Array.from(event.currentTarget.files);
                    formik.setFieldValue("doc", files);
                  }}
                  accept=".pdf, .jpg, .jpeg, .png"
                  className="border hover:border-blue-400 ring-1 transition-all duration-300 w-full rounded-md"
                />
                {errors.doc && touched.doc && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.doc as string}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="notes" className={`${styles.label}`}>
                  Extra Notes
                </label>
                <TextArea
                  id="notes"
                  value={values.notes}
                  onChange={handleChange}
                  placeholder="Extra notes"
                />
                {errors.notes && touched.notes && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.notes}
                  </span>
                )}
              </div>
            </section>

            <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
              <button
                type="submit"
                className={`${styles.small_btn} `}
                disabled={isLoading}
              >
                {isLoading ? "Please wait" : "Pay"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PendingPayments;
