import { AiOutlineSearch } from "react-icons/ai";
import { Pagination, Select } from "antd";
import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { formatDate2, formatNumber } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { useFetchBillsQuery } from "../../redux/features/finance/accounts_payable";
import axios from "axios";
import CreateBill2 from "./CreateBill";
import InvoiceDetails2 from "./InvoiceDetails2";
import { useFetchSuppliersQuery } from "@/redux/features/finance/suppliers";
const { Option } = Select;

const InvoiceProcessing = () => {
  PageTitle("Invoice Processing | AP");
  const [add, setAdd] = useState(false);
  const [view, setView] = useState(false);
  const [invoice, setInvoice] = useState({});

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [supplier_id, setSupplier_id] = useState<string | null>(null);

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
    status: "",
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
      {add && <CreateBill2 setOpen={setAdd} refetch={refetch} />}
      {/* {add && <CreateBill setOpen={setAdd} refetch={refetch} />} */}

      {view && (
        <InvoiceDetails2
          setOpen={setView}
          refetch={refetch}
          type="Processing"
          invoice={invoice}
        />
      )}

      <h1 className="text-black font-bold px-4 mt-2 text-base uppercase">
        Processed Invoices{" "}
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
          <div className="flex items-center gap-2">
            <button
              className={`${styles.primary_button} text-xs`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Creat New Bill</span>
            </button>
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
                <th className={`${styles.wide_tb_th} border`}>Status</th>
                {/* <th className={`${styles.wide_tb_th} border`}>Comment</th> */}
                {/* <th className={`${styles.wide_tb_th} border`}>Created At</th>
                <th className={`${styles.wide_tb_th} border`}>Updated At</th> */}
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
                        className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex items-center py-0.5 px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                        title="View Document"
                        onClick={() => viewDocument(item?._id)}
                      >
                        <AiOutlineFilePdf size={14} /> Docs
                      </span>
                    </span>
                  </td> */}
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={item.status}
                    >
                      {item?.status}
                    </td>
                    {/* <td
                    className={`${styles.td} border truncate-25`}
                    title={item.comments}
                  >
                    {item?.comments}
                  </td>
                  <td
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

// =============== THE OLD VERSION ===============
// const schema1 = Yup.object().shape({
//   supplier_invoice_no: Yup.string().required(
//     "Supplier's invoice number is required."
//   ),
//   supplier_invoice_date: Yup.date().required(
//     "Supplier's invoice date is required"
//   ),

//   amount: Yup.number()
//     .min(0, "Total Amount must be greater than or equal to 0")
//     .required("Total Amount is required."),

//   discount: Yup.number()
//     .min(0, "Discount must be greater than or equal to 0")
//     .required("Discount is required."),
//   due_date: Yup.date().required("Expected date is required"),

//   doc: Yup.mixed()
//     .required("Document is required")
//     .test(
//       "fileFormat",
//       "Unsupported file format. Please select a .pdf, .jpg, or .png file",
//       (values: any) => {
//         if (!values || values.length === 0) return true;

//         for (const value of values) {
//           if (!value || !value.type) return false;

//           if (
//             !["application/pdf", "image/jpeg", "image/png"].includes(value.type)
//           ) {
//             return false;
//           }
//         }
//         return true;
//       }
//     ),
// });

// type CalculationInput = {
//   amount: any;
//   discount: any;
//   extra_expenses: any;
//   withholdings: any;
//   withholdings_gra: any;
// };

// function calculateFinalAmount(input: CalculationInput): number | string {
//   let baseAmount = parseFloat(input.amount) - parseFloat(input.discount);

//   // Add extra expenses
//   const extraExpensesTotal = input.extra_expenses.reduce(
//     (sum, expense) => sum + parseFloat(expense.amount || "0"),
//     0
//   );

//   baseAmount += extraExpensesTotal;

//   // Subtract withholdings
//   const withholdingsTotal = input.withholdings.reduce(
//     (sum, withholding) => sum + parseFloat(withholding.amount || "0"),
//     0
//   );

//   const withholdingsGRATotal = input.withholdings_gra.reduce(
//     (sum, withholding) => sum + parseFloat(withholding.amount || "0"),
//     0
//   );

//   baseAmount -= withholdingsTotal + withholdingsGRATotal;

//   return formatNumber(baseAmount);
// }

// const CreateBill = ({ setOpen, refetch }: any) => {
//   const [selectedPO, setSelectedPO] = useState(null);
//   const [searchTerm, setSearchTerm] = useState("");

//   console.log("selected po", selectedPO);

//   const [calculatedPrice, setCalculatedPrice] = useState(0);

//   const { data: grData } = useFetchGRWithoutInvoiceQuery({
//     page: 1,
//     limit: -1,
//     searchTerm,
//     sortField: "createdAt",
//     sortOrder: "desc",
//   });

//   const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
//     if (e.target === e.currentTarget) {
//       setOpen(false);
//     }
//   };

//   const poCurrency = selectedPO?.po_id?.currency || "";

//   const { data: witholdingsData } = useFetchWithholdingsQuery({
//     page: 1,
//     limit: -1,
//     searchTerm: "",
//     sortField: "name",
//     sortOrder: "asc",
//     flag: "",
//   });

//   const [createBill, { data, isSuccess, isLoading, error }] =
//     useCreateBillMutation();

//   const formik = useFormik({
//     initialValues: {
//       supplier_invoice_no: "",
//       supplier_invoice_date: "",
//       due_date: "",
//       amount: "0",
//       discount: "0",
//       // extra_expenses: [{ description: "", amount: "" }],
//       extra_expenses: [{ description: "", amount: "" }],
//       withholdings: [{ id: "", description: "", amount: "" }],
//       withholdings_gra: [{ id: "", description: "", amount: "" }],
//       pr_id: "",
//       doc: null,
//     },
//     validationSchema: schema1,
//     onSubmit: async (values) => {
//       const formData = new FormData();

//       values.doc.forEach((file: File) => {
//         formData.append("files", file);
//       });

//       const cleanExtras = values.extra_expenses
//         ?.filter((item) => item.description?.trim() !== "")
//         .map((item) => ({
//           ...item,
//           amount: parseFloat(item.amount),
//         }));

//       const cleanWithholdings = values.withholdings
//         ?.filter((item) => item.description?.trim() !== "")
//         .map((item) => ({
//           ...item,
//           amount: parseFloat(item.amount),
//         }));

//       const cleanTaxes = values.withholdings_gra
//         ?.filter((item) => item.description?.trim() !== "")
//         .map((item) => ({
//           ...item,
//           amount: parseFloat(item.amount),
//         }));

//       formData.append("supplier_invoice_no", values.supplier_invoice_no);
//       formData.append("supplier_invoice_date", values.supplier_invoice_date);
//       formData.append("due_date", values.due_date);
//       formData.append("amount", values.amount.toString());
//       formData.append("discount", values.discount.toString());
//       formData.append("pr_id", values.pr_id);
//       formData.append("extra_expenses", JSON.stringify(cleanExtras));
//       formData.append("withholdings", JSON.stringify(cleanWithholdings));
//       formData.append("taxes", JSON.stringify(cleanTaxes));
//       // formData.append("extra_expenses", JSON.stringify(values.extra_expenses));
//       // formData.append("withholdings", JSON.stringify(values.withholdings));
//       // formData.append("taxes", JSON.stringify(values.withholdings_gra));

//       const result = await Swal.fire({
//         title: "Confirm Invoice Submission",
//         text: "You are about to add the supplier's invoice for verification. This action cannot be undone. Do you want to proceed?",
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonColor: "#28a745",
//         cancelButtonColor: "#d33",
//         confirmButtonText: "Yes, Submit Invoice",
//         cancelButtonText: "Cancel",
//       });

//       if (result.isConfirmed) {
//         try {
//           await createBill(formData);
//         } catch (error) {
//           console.error("Error submitting the invoice:", error);
//         }
//       }
//     },
//   });

//   useEffect(() => {
//     if (isSuccess) {
//       const message = `${data?.message}` || "Completed";
//       Swal.fire({
//         title: message,
//         icon: "success",
//         timer: 5000,
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       }).then((result) => {
//         if (result.isConfirmed || result.isDismissed) {
//           setOpen(false);
//           refetch();
//         }
//       });
//     }
//     if (error) {
//       if ("data" in error) {
//         const errorData = error as any;
//         Swal.fire({
//           title: "Oops...",
//           text: errorData?.data?.error || "Something went wrong!",
//           icon: "error",
//           // timer: 5000,
//           confirmButtonColor: "#727cf5",
//           showConfirmButton: true,
//         });
//       }
//     }
//   }, [isSuccess, error]);

//   useEffect(() => {
//     const discountedAmount =
//       parseFloat(values.amount) - parseFloat(values.discount);
//     setCalculatedPrice(discountedAmount);
//   }, [formik.values.amount, formik.values.discount]);

//   // const handleExtraExpensesChange = (index, value, name) => {
//   //   if (name === "description") {
//   //     const selectedItem = witholdingsData?.data.find(
//   //       (item) => item.name === value
//   //     );

//   //     formik.setFieldValue(`extra_expenses[${index}].description`, value);
//   //     formik.setFieldValue(
//   //       `extra_expenses[${index}].id`,
//   //       selectedItem?._id || ""
//   //     );
//   //     formik.setFieldValue(
//   //       `extra_expenses[${index}].amount`,
//   //       Number(((selectedItem?.rate * calculatedPrice) / 100).toFixed(2)) || ""
//   //     );
//   //   } else {
//   //     formik.setFieldValue(`extra_expenses[${index}].${name}`, value);
//   //   }
//   // };

//   const handleExtraExpensesChange = (index, value, name) => {
//     if (name === "description") {
//       const selectedItem = witholdingsData?.data.find(
//         (item) => item.name === value
//       );

//       // Update description and ID
//       formik.setFieldValue(`extra_expenses[${index}].description`, value);
//       formik.setFieldValue(
//         `extra_expenses[${index}].id`,
//         selectedItem?._id || ""
//       );

//       if (
//         selectedItem &&
//         /vat/i.test(selectedItem.name) &&
//         selectedItem.rate >= 15
//       ) {
//         // Calculate total of other extra expenses (excluding current VAT entry)
//         // console.log(
//         //   "formik.values.extra_expenses",
//         //   formik.values.extra_expenses
//         // );
//         const otherExpensesTotal = formik.values.extra_expenses
//           .filter((_, i) => i !== index)
//           .reduce((sum, item) => sum + Number(item.amount || 0), 0);

//         const baseAmount = calculatedPrice + otherExpensesTotal;
//         const vatAmount = Number(
//           ((selectedItem.rate * baseAmount) / 100).toFixed(2)
//         );

//         formik.setFieldValue(`extra_expenses[${index}].amount`, vatAmount);
//       } else {
//         const normalAmount =
//           Number(((selectedItem?.rate * calculatedPrice) / 100).toFixed(2)) ||
//           "";
//         formik.setFieldValue(`extra_expenses[${index}].amount`, normalAmount);
//       }
//     } else {
//       formik.setFieldValue(`extra_expenses[${index}].${name}`, value);
//     }
//   };

//   const addExtraExpenses = () => {
//     formik.setFieldValue("extra_expenses", [
//       ...formik.values.extra_expenses,
//       { description: "", amount: "" },
//     ]);
//   };

//   const removeExtraExpenses = (index) => {
//     const updatedExtras = formik.values.extra_expenses.filter(
//       (_, i) => i !== index
//     );
//     formik.setFieldValue("extra_expenses", updatedExtras);
//   };

//   //witholdings
//   const handleWithholdingsChange = (index, value, name) => {
//     if (name === "description") {
//       // Find the corresponding item from witholdingsData
//       const selectedItem = witholdingsData?.data.find(
//         (item) => item.name === value
//       );

//       formik.setFieldValue(`withholdings[${index}].description`, value);
//       formik.setFieldValue(
//         `withholdings[${index}].id`,
//         selectedItem?._id || ""
//       );
//       formik.setFieldValue(
//         `withholdings[${index}].amount`,
//         Number(((selectedItem?.rate * calculatedPrice) / 100).toFixed(2)) || ""
//       );
//     } else {
//       formik.setFieldValue(`withholdings[${index}].${name}`, value);
//     }
//   };

//   const addWithholdings = () => {
//     formik.setFieldValue("withholdings", [
//       ...formik.values.withholdings,
//       { id: "", description: "", amount: "" },
//     ]);
//   };

//   const removeWithholdings = (index) => {
//     const updatedWitholdings = formik.values.withholdings.filter(
//       (_, i) => i !== index
//     );
//     formik.setFieldValue("withholdings", updatedWitholdings);
//   };

//   //witholdings_gra
//   const handleWithholdingsGRAChange = (index, value, name) => {
//     if (name === "description") {
//       // Find the corresponding item from witholdingsData
//       const selectedItem = witholdingsData?.data.find(
//         (item) => item.name === value
//       );

//       formik.setFieldValue(`withholdings_gra[${index}].description`, value);
//       formik.setFieldValue(
//         `withholdings_gra[${index}].id`,
//         selectedItem?._id || ""
//       );
//       formik.setFieldValue(
//         `withholdings_gra[${index}].amount`,
//         ((selectedItem?.rate * calculatedPrice) / 100)?.toFixed(2) || ""
//       );
//     } else {
//       formik.setFieldValue(`withholdings_gra[${index}].${name}`, value);
//     }
//   };

//   const addWithholdingsGRA = () => {
//     formik.setFieldValue("withholdings_gra", [
//       ...formik.values.withholdings_gra,
//       { id: "", description: "", amount: "" },
//     ]);
//   };

//   const removeWithholdingsGRA = (index) => {
//     const updatedWithholdings = formik.values.withholdings_gra.filter(
//       (_, i) => i !== index
//     );
//     formik.setFieldValue("withholdings_gra", updatedWithholdings);
//   };

//   const {
//     errors,
//     touched,
//     values,
//     setValues,
//     setFieldValue,
//     handleChange,
//     handleSubmit,
//   } = formik;

//   // Update `projected_price` dynamically in Formik
//   useEffect(() => {
//     if (selectedPO) {
//       // setFieldValue("extra_expenses", selectedPO?.po_id?.extra_expenses);
//       setFieldValue("amount", selectedPO?.po_id?.total_amount_paid?.toFixed(2));
//     } else {
//       // setFieldValue("extra_expenses", [{ description: "", amount: "" }]);
//       setFieldValue("amount", "");
//     }
//   }, [selectedPO, values.pr_id]);

//   return (
//     <div
//       className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
//       onClick={handleClose}
//     >
//       <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[70%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
//         <div className="p-4">
//           <div className="flex items-center justify-center fade-in">
//             <img src="/images/jodi-logo.png" alt="" />
//           </div>
//           <h1 className="text-center text-xl text-[#000] font-extrabold my-3 uppercase">
//             Billing Input Form
//           </h1>
//           {/* search box */}

//           <div className="">
//             <label htmlFor="po_no" className={`${styles.label}`}>
//               Choose a GR for Billing <span className="text-[red]">*</span>
//             </label>
//             <Select
//               id="po_no"
//               showSearch
//               value={values.pr_id}
//               onChange={(value) => {
//                 const selectedItem = grData?.data.find(
//                   (pr) => pr._id === value
//                 );
//                 setValues((prev) => ({
//                   ...prev,
//                   pr_id: value,
//                 }));
//                 setSelectedPO(selectedItem || null);
//               }}
//               className="w-full"
//               placeholder="Choose a PO for Goods Receipt"
//               optionFilterProp="children"
//             >
//               <Option value="" label="choose">
//                 - - - -
//               </Option>
//               {grData?.data &&
//                 grData?.data.map((po: any, i: number) => (
//                   <Option
//                     key={i}
//                     value={po?._id}
//                     label={`${po.description} - ${po.code} `}
//                   >
//                     {`${po.gr_no}---(${po.po_id?.po_no})---${po?.po_id?.status}`}
//                   </Option>
//                 ))}
//             </Select>
//           </div>

//           <br />

//           <p
//             className="font-bold text-red-600 text-center"
//             hidden={!poCurrency}
//           >
//             Currency for the selected PO is {poCurrency}
//           </p>

//           {/* Supplier Details */}
//           <div className="bg-white shadow-md rounded-lg p-4 border border-gray-200">
//             <h2 className="text-lg font-semibold text-gray-800 mb-4">
//               Supplier Information
//             </h2>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-sm text-gray-700">
//               <div className="flex gap-1 whitespace-nowrap overflow-hidden text-ellipsis">
//                 <span className="font-medium text-gray-600">Name:</span>
//                 <span className="truncate">
//                   {selectedPO?.supplier_id?.name || "—"}
//                 </span>
//               </div>

//               <div className="flex gap-1 whitespace-nowrap overflow-hidden text-ellipsis">
//                 <span className="font-medium text-gray-600">Address:</span>
//                 <span className="truncate">
//                   {selectedPO?.supplier_id?.address || "—"}
//                 </span>
//               </div>

//               <div className="flex gap-1 whitespace-nowrap overflow-hidden text-ellipsis">
//                 <span className="font-medium text-gray-600">
//                   Contact Number:
//                 </span>
//                 <span className="truncate">
//                   {selectedPO?.supplier_id?.contact_number || "—"}
//                 </span>
//               </div>

//               <div className="flex gap-1 whitespace-nowrap overflow-hidden text-ellipsis">
//                 <span className="font-medium text-gray-600">
//                   Contact Email:
//                 </span>
//                 <span className="truncate">
//                   {selectedPO?.supplier_id?.contact_email || "—"}
//                 </span>
//               </div>

//               {selectedPO?.supplier_id?.payment_terms && (
//                 <div className="flex gap-1 whitespace-nowrap overflow-hidden text-ellipsis">
//                   <span className="font-medium text-gray-600">
//                     Payment Terms:
//                   </span>
//                   <span className="truncate">
//                     {selectedPO?.supplier_id?.payment_terms} Pymt Terms
//                   </span>
//                 </div>
//               )}

//               <div className="flex gap-1 whitespace-nowrap overflow-hidden text-ellipsis">
//                 <span className="font-medium text-gray-600">Currency:</span>
//                 <span className="truncate">{poCurrency || "—"}</span>
//               </div>
//             </div>
//           </div>

//           <br />

//           <main className="">
//             {/* Items Table */}
//             <h1 className="font-bold">Line item(s)</h1>
//             <div className="overflow-x-auto">
//               <table className="table-auto w-full border-collapse border border-gray-300">
//                 <thead className="bg-gray-200 text-black text-xs">
//                   <tr>
//                     <th className="border border-gray-300 px-4 py-2 text-left">
//                       Code
//                     </th>
//                     <th className="border border-gray-300 px-4 py-2 text-left">
//                       Part No
//                     </th>
//                     <th className="border border-gray-300 px-4 py-2 text-left">
//                       Description
//                     </th>
//                     <th className="border border-gray-300 px-4 py-2 text-left">
//                       UOM
//                     </th>
//                     {/* <th className="border border-gray-300 px-4 py-2">
//                       Unit Price
//                     </th> */}
//                     <th className="border border-gray-300 px-4 py-2">
//                       Qty Received
//                     </th>{" "}
//                     <th className="border border-gray-300 px-4 py-2">
//                       Qty Rem.
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="text-xs">
//                   {selectedPO?.items?.map((item, index) => (
//                     <tr key={index}>
//                       <td className="border border-gray-300 px-4 py-2">
//                         {item?.code?.code}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2">
//                         {item?.code?.pat_number}
//                       </td>
//                       <td
//                         className="border border-gray-300 px-4 py-2 truncate-25"
//                         title={item?.code?.description}
//                       >
//                         {item?.code?.description}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2">
//                         {item?.code?.unit_of_measure}
//                       </td>
//                       {/* <td className="border border-gray-300 px-4 py-2">
//                         {item?.code?.unit_of_measure}
//                       </td> */}
//                       <td className="border border-gray-300 px-4 py-2 text-center">
//                         {item?.quantity_received}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-center">
//                         {item?.remaining_quantity}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </main>

//           {selectedPO?.items &&
//             selectedPO?.items?.map((item, i) => (
//               <section
//                 className="w-full gridgrid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm hidden"
//                 key={i}
//               >
//                 {/* Left Column */}
//                 <div className="space-y-4">
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">
//                       Supplier/Vendor:
//                     </span>{" "}
//                     <span className="">{selectedPO?.supplier_id?.name}</span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">Item Name:</span>{" "}
//                     <span className="">{item?.code?.description}</span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">Item Code:</span>{" "}
//                     <span className="">{item?.code?.code}</span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">
//                       Part Number:
//                     </span>{" "}
//                     <span className="">{item?.code?.pat_number}</span>
//                   </p>
//                 </div>
//                 {/* Right Column */}
//                 <div className="space-y-4">
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">
//                       Unit of Measure:
//                     </span>{" "}
//                     <span className="">{item?.code?.unit_of_measure}</span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">
//                       Unit Price:
//                     </span>{" "}
//                     <span className="">
//                       ${formatNumber(selectedPO?.po_id?.items[0]?.paid_price)}
//                     </span>{" "}
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">
//                       Quantity Purchased:
//                     </span>{" "}
//                     <span className="">
//                       {selectedPO?.po_id?.items[0]?.quantity}
//                     </span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">
//                       Quantity Received:
//                     </span>{" "}
//                     <span className="">{item?.quantity_received}</span>{" "}
//                   </p>
//                   <p className="text-sm text-black">
//                     <span className="font-semibold text-black">
//                       Receiving Status:
//                     </span>{" "}
//                     <span className="font-bold">
//                       {selectedPO?.po_id?.status}
//                     </span>
//                   </p>
//                 </div>
//               </section>
//             ))}

//           <br />
//           <form className="space-y-4" onSubmit={handleSubmit}>
//             <section className="flex justify-between gap-6">
//               <div className="w-1/2">
//                 <label htmlFor="amount" className={`${styles.label}`}>
//                   Total Amount <span className="text-[red]">*</span>
//                 </label>
//                 <Input
//                   type="number"
//                   id="amount"
//                   value={values.amount}
//                   onChange={handleChange}
//                   placeholder="Ex. 4000"
//                   disabled
//                 />
//                 {errors.amount && touched.amount && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.amount}
//                   </span>
//                 )}
//               </div>
//               <div className="w-1/2 ">
//                 <label htmlFor="discount" className={`${styles.label}`}>
//                   Discount
//                 </label>
//                 <Input
//                   type="number"
//                   id="discount"
//                   value={values.discount}
//                   onChange={handleChange}
//                   placeholder="Ex. 200.34"
//                   //   min={1}
//                 />
//                 {errors.discount && touched.discount && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.discount}
//                   </span>
//                 )}
//               </div>
//             </section>
//             <section className="flex justify-between gap-6">
//               <div className="w-1/2">
//                 <label
//                   htmlFor="supplier_invoice_no"
//                   className={`${styles.label}`}
//                 >
//                   Supplier's Invoice Number{" "}
//                   <span className="text-[red]">*</span>
//                 </label>
//                 <Input
//                   type="text"
//                   id="supplier_invoice_no"
//                   value={values.supplier_invoice_no}
//                   onChange={handleChange}
//                   placeholder="Ex. INV00001"
//                 />
//                 {errors.supplier_invoice_no && touched.supplier_invoice_no && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.supplier_invoice_no}
//                   </span>
//                 )}
//               </div>
//               <div className="w-1/2">
//                 <label htmlFor="supplier_invoice_date" className={styles.label}>
//                   Supplier's Invoice Date <span className="text-[red]">*</span>
//                 </label>
//                 <input
//                   type="date"
//                   id="supplier_invoice_date"
//                   className={`${styles.input} !py-0.5 text-[#6c757d] ${
//                     errors.supplier_invoice_date &&
//                     touched.supplier_invoice_date &&
//                     "border-red-500"
//                   }`}
//                   value={values.supplier_invoice_date}
//                   onChange={handleChange}
//                 />
//                 {errors.due_date && touched.due_date && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.due_date}
//                   </span>
//                 )}
//               </div>
//             </section>

//             <section className="flex justify-between gap-6">
//               <div className="w-1/2">
//                 <label htmlFor="due_date" className={styles.label}>
//                   Due Date <span className="text-[red]">*</span>
//                 </label>
//                 <input
//                   type="date"
//                   id="due_date"
//                   className={`${styles.input} !py-0.5 text-[#6c757d] ${
//                     errors.due_date && touched.due_date && "border-red-500"
//                   }`}
//                   value={values.due_date}
//                   onChange={handleChange}
//                 />
//                 {errors.due_date && touched.due_date && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.due_date}
//                   </span>
//                 )}
//               </div>
//               <div className="w-1/2">
//                 <label htmlFor="doc" className={`${styles.label}`}>
//                   Upload Invoice (pdf/image){" "}
//                   <span className="text-[red]">*</span>
//                 </label>
//                 <input
//                   type="file"
//                   id="doc"
//                   multiple
//                   onChange={(event: any) => {
//                     const files = Array.from(event.currentTarget.files);
//                     formik.setFieldValue("doc", files); // Use formik's setFieldValue
//                   }}
//                   accept=".pdf, .jpg, .jpeg, .png"
//                   className="border hover:border-blue-400 ring-1 transition-all duration-300 w-full rounded-md"
//                 />
//                 {errors.doc && touched.doc && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.doc as string}
//                   </span>
//                 )}
//               </div>
//             </section>

//             <br />

//             <label
//               htmlFor="extra_expenses"
//               className={`${styles.label} font-bold text-black`}
//             >
//               Extra Cost (if applicable)
//             </label>

//             {values.extra_expenses?.map((expense, index) => (
//               <section className="flex gap-3" key={index}>
//                 <div className="flex w-11/12 gap-4">
//                   <div className="w-1/2">
//                     <label className={`${styles.label}`}>Description</label>
//                     <Select
//                       id={`description-${index}`}
//                       showSearch
//                       value={expense.description} // Bind the selected value
//                       onChange={(value) =>
//                         handleExtraExpensesChange(index, value, "description")
//                       } // Update the description field
//                       className="w-full"
//                       placeholder="Select Parent Cost Code"
//                       optionFilterProp="children" // Enables filtering based on option text
//                     >
//                       <Option value="" label="choose">
//                         - - - -
//                       </Option>
//                       {witholdingsData?.data &&
//                         witholdingsData.data
//                           .filter((item) => item.flag === "Extra")
//                           .map((item, i) => (
//                             <Option key={i} value={item.name} label={item.name}>
//                               {item.name}
//                             </Option>
//                           ))}
//                     </Select>
//                   </div>

//                   <div className="w-1/2">
//                     <label className={`${styles.label}`}>Amount</label>
//                     <Input
//                       type="number"
//                       name="amount"
//                       value={expense.amount}
//                       placeholder="Ex: 350.34"
//                       onChange={(e) =>
//                         handleExtraExpensesChange(
//                           index,
//                           e.target.value,
//                           "amount"
//                         )
//                       }
//                     />
//                   </div>
//                 </div>

//                 <div className="flex items-center gap-1 mt-4">
//                   <button
//                     type="button"
//                     hidden={index == 0}
//                     className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
//                     onClick={() => removeExtraExpenses(index)}
//                   >
//                     -
//                   </button>
//                   <button
//                     type="button"
//                     className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
//                     onClick={addExtraExpenses}
//                   >
//                     +
//                   </button>
//                 </div>
//               </section>
//             ))}

//             <br />
//             <label
//               htmlFor="withholdings"
//               className={`${styles.label} font-bold text-black`}
//             >
//               GRA Tax Withholding (if applicable)
//             </label>

//             {values.withholdings_gra?.map((withholding, index) => (
//               <section className="flex gap-3" key={index}>
//                 <div className="flex w-11/12 gap-4">
//                   <div className="w-1/2">
//                     <label className={`${styles.label}`}>Description</label>
//                     <Select
//                       id={`description-${index}`}
//                       showSearch
//                       value={withholding.description} // Bind the selected value
//                       onChange={(value) =>
//                         handleWithholdingsGRAChange(index, value, "description")
//                       } // Update the description field
//                       className="w-full"
//                       placeholder="Select Parent Cost Code E.g Steel"
//                       optionFilterProp="children" // Enables filtering based on option text
//                     >
//                       <Option value="" label="choose">
//                         - - - -
//                       </Option>
//                       {witholdingsData?.data &&
//                         witholdingsData.data
//                           .filter((item) => item.flag === "GRA")
//                           .map((item, i) => (
//                             <Option key={i} value={item.name} label={item.name}>
//                               {item.name}
//                             </Option>
//                           ))}
//                     </Select>
//                   </div>

//                   <div className="w-1/2">
//                     <label className={`${styles.label}`}>Amount</label>
//                     <Input
//                       type="number"
//                       name="amount"
//                       value={withholding.amount}
//                       placeholder="Ex: 350.34"
//                       onChange={(e) =>
//                         handleWithholdingsGRAChange(
//                           index,
//                           e.target.value,
//                           "amount"
//                         )
//                       }
//                     />
//                   </div>
//                 </div>

//                 <div className="flex items-center gap-1 mt-4">
//                   <button
//                     type="button"
//                     hidden={index == 0}
//                     className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
//                     onClick={() => removeWithholdingsGRA(index)}
//                   >
//                     -
//                   </button>
//                   <button
//                     type="button"
//                     className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
//                     onClick={addWithholdingsGRA}
//                   >
//                     +
//                   </button>
//                 </div>
//               </section>
//             ))}

//             <br />
//             <label
//               htmlFor="withholdings"
//               className={`${styles.label} font-bold text-black`}
//             >
//               Internal Withholding (if applicable)
//             </label>

//             {values.withholdings?.map((withholding, index) => (
//               <section className="flex gap-3" key={index}>
//                 <div className="flex w-11/12 gap-4">
//                   <div className="w-1/2">
//                     <label className={`${styles.label}`}>Description</label>
//                     <Select
//                       id={`description-${index}`}
//                       showSearch
//                       value={withholding.description}
//                       onChange={(value) =>
//                         handleWithholdingsChange(index, value, "description")
//                       }
//                       className="w-full"
//                       placeholder="Select Parent Cost Code E.g Steel"
//                       optionFilterProp="children"
//                     >
//                       <Option value="" label="choose">
//                         - - - -
//                       </Option>
//                       {witholdingsData?.data &&
//                         witholdingsData.data
//                           .filter((item) => item.flag === "Internal")
//                           .map((item, i) => (
//                             <Option key={i} value={item.name} label={item.name}>
//                               {item.name}
//                             </Option>
//                           ))}
//                     </Select>
//                   </div>

//                   <div className="w-1/2">
//                     <label className={`${styles.label}`}>Amount</label>
//                     <Input
//                       type="number"
//                       name="amount"
//                       value={withholding.amount}
//                       placeholder="Ex: 350.34"
//                       onChange={(e) =>
//                         handleWithholdingsChange(
//                           index,
//                           e.target.value,
//                           "amount"
//                         )
//                       }
//                     />
//                   </div>
//                 </div>

//                 <div className="flex items-center gap-1 mt-4">
//                   <button
//                     type="button"
//                     hidden={index == 0}
//                     className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
//                     onClick={() => removeWithholdings(index)}
//                   >
//                     -
//                   </button>
//                   <button
//                     type="button"
//                     className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
//                     onClick={addWithholdings}
//                   >
//                     +
//                   </button>
//                 </div>
//               </section>
//             ))}
//             <section className="flex justify-between">
//               <div>
//                 <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
//                   <button
//                     type="submit"
//                     className={`${styles.small_btn} `}
//                     disabled={isLoading}
//                   >
//                     {isLoading ? "Please wait" : "Save"}
//                   </button>
//                 </div>
//               </div>
//               {/* Right Column */}
//               <div className="space-y-4 border rounded-md p-2 w-[50%]">
//                 <p className="text-sm text-black font-semibold flex justify-between">
//                   Sub Total:
//                   <span className="font-semibold text-right">
//                     {formatNumber(values.amount) || "0.00"}
//                   </span>
//                 </p>
//                 <p className="text-sm text-black font-semibold flex justify-between">
//                   Discount:
//                   <span className="font-semibold text-right">
//                     {`(${formatNumber(values?.discount)})` || "0.00"}
//                   </span>
//                 </p>
//                 {values?.extra_expenses?.map((expense, i) => (
//                   <>
//                     <p className="text-sm text-black font-semibold flex justify-between">
//                       {expense?.description}:
//                       <span className="font-semibold text-right">
//                         {`${formatNumber(expense?.amount || "0")}`}
//                       </span>
//                     </p>
//                   </>
//                 ))}
//                 {values?.withholdings_gra?.map((expense, i) => (
//                   <>
//                     <p className="text-sm text-black font-semibold flex justify-between">
//                       {expense?.description}:
//                       <span className="font-semibold text-right">
//                         {`(${formatNumber(expense?.amount || "0")})`}
//                       </span>
//                     </p>
//                   </>
//                 ))}
//                 {values?.withholdings?.map((expense, i) => (
//                   <>
//                     <p className="text-sm text-black font-semibold flex justify-between">
//                       {expense?.description}:
//                       <span className="font-semibold text-right">
//                         {`(${formatNumber(expense?.amount || "0")})`}
//                       </span>
//                     </p>
//                   </>
//                 ))}
//                 {/* {selectedPO?.po_id?.extra_expenses?.map((expense, i) => (
//                   <>
//                     <p className="text-sm text-black font-semibold flex justify-between">
//                       {expense?.description}:
//                       <span className="font-semibold text-right">
//                         {expense.type === "Withholdings"
//                           ? `(${formatNumber(expense?.amount)})`
//                           : expense.type === "Tax"
//                           ? `(${formatNumber(expense?.amount)})`
//                           : "" + formatNumber(expense?.amount)}
//                       </span>
//                     </p>
//                   </>
//                 ))} */}

//                 <hr />
//                 <p className="text-sm text-black font-semibold flex justify-between ">
//                   Net Total ({poCurrency}):
//                   <span className="font-extrabold text-right">
//                     {/* {formatNumber(selectedPO?.po_id?.gross_amount) || "0.00"} */}
//                     {calculateFinalAmount({
//                       amount: values.amount,
//                       discount: values.discount,
//                       extra_expenses: values.extra_expenses,
//                       withholdings: values.withholdings,
//                       withholdings_gra: values.withholdings_gra,
//                     })}
//                   </span>
//                 </p>
//               </div>
//             </section>
//             <br />
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

export default InvoiceProcessing;
