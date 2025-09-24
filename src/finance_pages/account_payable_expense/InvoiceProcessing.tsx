import { AiOutlineFilePdf, AiOutlineSearch } from "react-icons/ai";
import { Descriptions, Pagination } from "antd";
import { useState, useEffect } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { formatDate2, formatNumber } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { useNaturalAccountSubSubItemsQuery } from "../../redux/features/accounts/chart_of_accounts";
import axios from "axios";
import { useFetchRequisitionsWithoutInvoiceQuery } from "../../redux/features/finance/requisitions";
import {
  useCreateExpenseBillMutation,
  useFetchExpenseBillsQuery,
} from "../../redux/features/finance/expense_payable";
import ExpenseInvoiceDetails from "./ExpenseInvoiceDetails";
import { useFetchWithholdingsQuery } from "../../redux/features/finance/witholdings";
import { FaClipboardList } from "react-icons/fa";
import CreateExpenseBill from "./CreateBill";

type CalculationInput = {
  amount: any;
  discount: any;
  extra_expenses: any;
  withholdings: any;
  withholdings_gra: any;
};

function calculateFinalAmount(input: CalculationInput): number | string {
  let baseAmount = parseFloat(input.amount) - parseFloat(input.discount);

  // Add extra expenses
  const extraExpensesTotal = input.extra_expenses.reduce(
    (sum, expense) => sum + parseFloat(expense.amount || "0"),
    0
  );

  baseAmount += extraExpensesTotal;

  // Subtract withholdings
  const withholdingsTotal = input.withholdings.reduce(
    (sum, withholding) => sum + parseFloat(withholding.amount || "0"),
    0
  );

  const withholdingsGRATotal = input.withholdings_gra.reduce(
    (sum, withholding) => sum + parseFloat(withholding.amount || "0"),
    0
  );

  baseAmount -= withholdingsTotal + withholdingsGRATotal;

  return formatNumber(baseAmount);
}

function calculateFinalAmounts(
  totalAmount,
  extraExpenses,
  withholdings,
  withholdingsGRA
) {
  // Calculate total extra expenses
  const extraExpensesSum = extraExpenses.reduce((sum, item) => {
    const amount = parseFloat(item.amount) || 0;
    return sum + amount;
  }, 0);

  // Calculate total withholdings
  const withholdingsSum = withholdings.reduce((sum, item) => {
    const amount = parseFloat(item.amount) || 0;
    return sum + amount;
  }, 0);

  // Calculate total withholdings
  const withholdingsGRASum = withholdingsGRA.reduce((sum, item) => {
    const amount = parseFloat(item.amount) || 0;
    return sum + amount;
  }, 0);

  // Calculate the final amount
  const finalAmount =
    totalAmount + extraExpensesSum - withholdingsSum - withholdingsGRASum;

  return finalAmount;
}

function listEmployees(employees) {
  // Limit for display
  const DISPLAY_LIMIT = 10;

  // Map the names with index
  const namesWithIndex = employees.map(
    (employee, index) =>
      `${employee.firstname} ${employee.lastname} (${employee.staff_id})`
  );

  // Handle cases where the length exceeds the display limit
  if (namesWithIndex.length > DISPLAY_LIMIT) {
    const visibleNames = namesWithIndex.slice(0, DISPLAY_LIMIT).join(", ");
    const remaining = namesWithIndex.length - DISPLAY_LIMIT;
    return `${visibleNames}, and ${remaining} others`;
  }

  // If within the limit, join all names
  return namesWithIndex.join(", ");
}

const InvoiceProcessing = () => {
  PageTitle("Invoice Processing | AP");
  const [add, setAdd] = useState(false);
  const [view, setView] = useState(false);
  const [invoice, setInvoice] = useState({});

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");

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
    status: "",
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
        }/purchase/expense/fetch-documents?id=${id}`,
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
      {/* {add && <CreateBill setOpen={setAdd} refetch={refetch} />} */}

      {add && <CreateExpenseBill setOpen={setAdd} refetch={refetch} />}

      {view && (
        <ExpenseInvoiceDetails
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
                <th className={`${styles.th} border`}>#</th>
                <th className={`${styles.wide_tb_th2} border`}>No</th>
                <th className={`${styles.wide_tb_th} border`}>Inv. No</th>
                <th className={`${styles.wide_tb_th} border`}>Due Date</th>
                <th className={`${styles.wide_tb_th} border`}>Request No</th>
                <th className={`${styles.wide_tb_th} border text-right`}>
                  Total Amount
                </th>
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
                            item?.status == "Paid"
                              ? "bg-green-800"
                              : item?.status == "Discrepant" && "bg-red-600"
                          } bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white `}
                        >
                          <FaClipboardList className="text-[12px]" />
                          {item?.invoice_no}
                        </span>
                      </span>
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

const schema = Yup.object().shape({
  due_date: Yup.date().required("Due date is required"),

  doc: Yup.mixed()
    .nullable("Document is required")
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, or .png file",
      (values: any) => {
        if (!values || values.length === 0) return true;

        for (const value of values) {
          if (!value || !value.type) return false;

          if (
            !["application/pdf", "image/jpeg", "image/png"].includes(value.type)
          ) {
            return false;
          }
        }
        return true;
      }
    ),
});

const CreateBill = ({ setOpen, refetch }: any) => {
  const [selectedPO, setSelectedPO] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
        }/purchase/expense/fetch-documents?id=${id}`,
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

  console.log("selected po", selectedPO);

  const { data: witholdingsData } = useFetchWithholdingsQuery(
    {
      page: 1,
      limit: -1,
      searchTerm: "",
      sortField: "name",
      sortOrder: "asc",
      flag: "",
    },
    {
      refetchOnFocus: true,
      refetchOnMountOrArgChange: true,
    }
  );

  const { data: expenseData } = useFetchRequisitionsWithoutInvoiceQuery(
    {
      page: 1,
      limit: -1,
      searchTerm,
      sortField: "createdAt",
      sortOrder: "desc",
      status: "Approved",
    },
    {
      refetchOnFocus: true,
      refetchOnMountOrArgChange: true,
    }
  );

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const exCurrency = selectedPO?.currency || "";

  const [createBill, { data, isSuccess, isLoading, error }] =
    useCreateExpenseBillMutation();

  const formik = useFormik({
    initialValues: {
      supplier_invoice_no: "",
      supplier_invoice_date: "",
      due_date: "",
      amount: 0,
      discount: 0,
      extra_expenses: [{ id: "", description: "", amount: "" }],
      withholdings: [{ id: "", description: "", amount: "" }],
      withholdings_gra: [{ id: "", description: "", amount: "" }],
      req_id: "",
      doc: null,
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const formData = new FormData();

      values.doc.forEach((file: File) => {
        formData.append("files", file);
      });

      const cleanExtras = values.extra_expenses
        ?.filter((item) => item.description?.trim() !== "")
        .map((item) => ({
          ...item,
          amount: parseFloat(item.amount),
        }));

      const cleanWithholdings = values.withholdings
        ?.filter((item) => item.description?.trim() !== "")
        .map((item) => ({
          ...item,
          amount: parseFloat(item.amount),
        }));

      const cleanTaxes = values.withholdings_gra
        ?.filter((item) => item.description?.trim() !== "")
        .map((item) => ({
          ...item,
          amount: parseFloat(item.amount),
        }));

      formData.append("supplier_invoice_no", values.supplier_invoice_no);
      formData.append("supplier_invoice_date", values.supplier_invoice_date);
      formData.append("discount", values.discount.toString());
      formData.append("due_date", values.due_date);
      formData.append("req_id", values.req_id);
      formData.append("extras", JSON.stringify(cleanExtras));
      formData.append("withholdings", JSON.stringify(cleanWithholdings));
      formData.append("taxes", JSON.stringify(cleanTaxes));
      // formData.append("extras", JSON.stringify(values.extra_expenses));
      // formData.append("withholdings", JSON.stringify(values.withholdings));
      // formData.append("taxes", JSON.stringify(values.withholdings_gra));

      const result = await Swal.fire({
        title: "Confirm Expense Invoice Submission",
        text: "You are about to add the expense invoice for verification. This action cannot be undone. Do you want to proceed?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#28a745",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, Submit Invoice",
        cancelButtonText: "Cancel",
      });

      if (result.isConfirmed) {
        try {
          await createBill(formData);
        } catch (error) {
          console.error("Error submitting the invoice:", error);
        }
      }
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

  // const handleExtraExpensesChange = (index, value, name) => {
  //   if (name === "description") {
  //     const selectedItem = witholdingsData?.data.find(
  //       (item) => item.name === value
  //     );

  //     formik.setFieldValue(`extra_expenses[${index}].description`, value);
  //     formik.setFieldValue(
  //       `extra_expenses[${index}].id`,
  //       selectedItem?._id || ""
  //     );
  //     formik.setFieldValue(
  //       `extra_expenses[${index}].amount`,
  //       ((selectedItem?.rate * selectedPO?.total_amount) / 100)?.toFixed(2) ||
  //         ""
  //     );
  //   } else {
  //     formik.setFieldValue(`extra_expenses[${index}].${name}`, value);
  //   }
  // };

  const handleExtraExpensesChange = (index, value, name) => {
    if (name === "description") {
      const selectedItem = witholdingsData?.data.find(
        (item) => item.name === value
      );

      // Update description and ID
      formik.setFieldValue(`extra_expenses[${index}].description`, value);
      formik.setFieldValue(
        `extra_expenses[${index}].id`,
        selectedItem?._id || ""
      );

      if (
        selectedItem &&
        /vat/i.test(selectedItem.name) &&
        selectedItem.rate >= 15
      ) {
        // Calculate total of other extra expenses (excluding current VAT entry)
        //  console.log(
        //     "formik.values.extra_expenses",
        //     formik.values.extra_expenses
        //   );
        const otherExpensesTotal = formik.values.extra_expenses
          .filter((_, i) => i !== index)
          .reduce((sum, item) => sum + Number(item.amount || 0), 0);

        const baseAmount = selectedPO?.total_amount + otherExpensesTotal;
        const vatAmount = Number(
          ((selectedItem.rate * baseAmount) / 100).toFixed(2)
        );

        formik.setFieldValue(`extra_expenses[${index}].amount`, vatAmount);
      } else {
        const normalAmount =
          Number(
            ((selectedItem?.rate * selectedPO?.total_amount) / 100).toFixed(2)
          ) || "";
        formik.setFieldValue(`extra_expenses[${index}].amount`, normalAmount);
      }
    } else {
      formik.setFieldValue(`extra_expenses[${index}].${name}`, value);
    }
  };

  const addExtraExpenses = () => {
    formik.setFieldValue("extra_expenses", [
      ...formik.values.extra_expenses,
      { id: "", description: "", amount: "" },
    ]);
  };

  const removeExtraExpenses = (index) => {
    const updatedCharges = formik.values.extra_expenses.filter(
      (_, i) => i !== index
    );
    formik.setFieldValue("extra_expenses", updatedCharges);
  };

  //witholdings
  const handleWithholdingsChange = (index, value, name) => {
    if (name === "description") {
      // Find the corresponding item from witholdingsData
      const selectedItem = witholdingsData?.data.find(
        (item) => item.name === value
      );

      formik.setFieldValue(`withholdings[${index}].description`, value);
      formik.setFieldValue(
        `withholdings[${index}].id`,
        selectedItem?._id || ""
      );
      formik.setFieldValue(
        `withholdings[${index}].amount`,
        Number(
          ((selectedItem?.rate * selectedPO?.total_amount) / 100)?.toFixed(2)
        ) || ""
      );
    } else {
      formik.setFieldValue(`withholdings[${index}].${name}`, value);
    }
  };

  const addWithholdings = () => {
    formik.setFieldValue("withholdings", [
      ...formik.values.withholdings,
      { id: "", description: "", amount: "" },
    ]);
  };

  const removeWithholdings = (index) => {
    const updatedWitholdings = formik.values.withholdings.filter(
      (_, i) => i !== index
    );
    formik.setFieldValue("withholdings", updatedWitholdings);
  };

  const { errors, touched, values, setValues, handleChange, handleSubmit } =
    formik;

  //witholdings_gra
  // const handleWithholdingsGRAChange = (index, value, name) => {
  //   formik.setFieldValue(`withholdings_gra[${index}].${name}`, value);
  // };

  const handleWithholdingsGRAChange = (index, value, name) => {
    if (name === "description") {
      // Find the corresponding item from witholdingsData
      const selectedItem = witholdingsData?.data.find(
        (item) => item.name === value
      );

      formik.setFieldValue(`withholdings_gra[${index}].description`, value);
      formik.setFieldValue(
        `withholdings_gra[${index}].id`,
        selectedItem?._id || ""
      );
      formik.setFieldValue(
        `withholdings_gra[${index}].amount`,
        ((selectedItem?.rate * selectedPO?.total_amount) / 100)?.toFixed(2) ||
          ""
      );
    } else {
      formik.setFieldValue(`withholdings_gra[${index}].${name}`, value);
    }
  };

  const addWithholdingsGRA = () => {
    formik.setFieldValue("withholdings_gra", [
      ...formik.values.withholdings_gra,
      { id: "", description: "", amount: "" },
    ]);
  };

  const removeWithholdingsGRA = (index) => {
    const updatedWithholdings = formik.values.withholdings_gra.filter(
      (_, i) => i !== index
    );
    formik.setFieldValue("withholdings_gra", updatedWithholdings);
  };

  // Update `projected_price` dynamically in Formik
  useEffect(() => {
    if (selectedPO) {
      // setFieldValue("extra_expenses", selectedPO?.po_id?.extra_expenses);
      formik.setFieldValue("amount", selectedPO?.total_amount?.toFixed(2));
    } else {
      // setFieldValue("extra_expenses", [{ description: "", amount: "" }]);
      formik.setFieldValue("amount", "");
    }
  }, [selectedPO, values.req_id]);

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
          <h1 className="text-center text-xl text-[#000] font-extrabold my-3 uppercase">
            Billing Input Form
          </h1>
          {/* search box */}

          <div className="">
            <label htmlFor="po_no" className={`${styles.label}`}>
              Choose an Expense for Billing{" "}
              <span className="text-[red]">*</span>
            </label>
            <Select
              id="req_id"
              showSearch
              value={values.req_id}
              onChange={(value) => {
                const selectedItem = expenseData?.data.find(
                  (pr) => pr._id === value
                );
                setValues((prev) => ({
                  ...prev,
                  req_id: value,
                }));
                setSelectedPO(selectedItem || null);
              }}
              className="w-full"
              placeholder=""
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {expenseData?.data &&
                expenseData?.data.map((expense: any, i: number) => (
                  <Option
                    key={i}
                    value={expense?._id}
                    label={`${expense.expense_req_no} ${expense.type} `}
                  >
                    {`${expense.expense_req_no} - ${expense.type} ${
                      expense.requireReceipt ? `**** ${expense.status}` : ""
                    } `}
                  </Option>
                ))}
            </Select>
          </div>

          <br />

          <p className="font-bold text-red-600" hidden={!exCurrency}>
            Currency for the selected PO is {exCurrency}
          </p>
          <br />

          {selectedPO && selectedPO.supplier_id && (
            <section>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Supplier Information
              </h3>
              <Descriptions
                bordered
                column={1}
                size="small"
                labelStyle={{ fontWeight: 600 }}
              >
                <Descriptions.Item label="Name">
                  {selectedPO?.supplier_id?.name}
                </Descriptions.Item>
                <Descriptions.Item label="Email">
                  {selectedPO?.supplier_id?.contact_email}
                </Descriptions.Item>
                <Descriptions.Item label="Phone">
                  {selectedPO?.supplier_id?.contact_number}
                </Descriptions.Item>
                <Descriptions.Item label="Address">
                  {selectedPO?.supplier_id?.address}
                </Descriptions.Item>
              </Descriptions>
            </section>
          )}

          <br />

          <main className="">
            {selectedPO?.type === "Fuel" && selectedPO?.fuelDetails && (
              <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                {/* Left Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Cost Code Item:
                    </span>{" "}
                    <span className="bg-amber-50 font-extrabold">
                      {selectedPO?.fuelDetails?.cc_id?.code +
                        ". " +
                        selectedPO?.fuelDetails?.cc_id?.description}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Amount:
                    </span>{" "}
                    <span className="bg-amber-50 font-extrabold">
                      {formatNumber(selectedPO?.fuelDetails?.amount) || "0.00"}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Usage Duration:
                    </span>{" "}
                    <span className="">
                      {selectedPO?.fuelDetails?.expected_hours + " hrs"}
                    </span>
                  </p>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Start Date of Fuel Usage:
                    </span>{" "}
                    <span className="">
                      {formatDate2(selectedPO?.fuelDetails?.from)}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      End Date of Fuel Usage:
                    </span>{" "}
                    <span className="">
                      {formatDate2(selectedPO?.fuelDetails?.to)}
                    </span>
                  </p>
                  <p className="text-sm flex gap-2">
                    <span className="font-semibold text-black">
                      Attached DOC:
                    </span>{" "}
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                        title="View Document"
                        onClick={() => viewDocument(selectedPO?._id)}
                      >
                        <AiOutlineFilePdf size={14} /> Docs
                      </span>
                    </span>
                  </p>
                </div>
              </section>
            )}

            {selectedPO?.type === "Travel" && selectedPO?.travelDetails && (
              <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                {/* Left Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Cost Code Item:
                    </span>{" "}
                    <span className="bg-amber-50 font-extrabold">
                      {selectedPO?.travelDetails?.cc_id?.code +
                        ". " +
                        selectedPO?.travelDetails?.cc_id?.description}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Amount:
                    </span>{" "}
                    <span className="bg-amber-50 font-extrabold">
                      {formatNumber(selectedPO?.travelDetails?.amount) ||
                        "0.00"}
                    </span>
                  </p>

                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Justification
                    </span>{" "}
                    <span className="bg-amber">
                      {selectedPO?.travelDetails?.justification}
                    </span>
                  </p>
                  <p className="text-sm flex gap-2">
                    <span className="font-semibold text-black">
                      Attached DOC:
                    </span>{" "}
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                        title="View Document"
                        onClick={() => viewDocument(selectedPO?._id)}
                      >
                        <AiOutlineFilePdf size={14} /> Docs
                      </span>
                    </span>
                  </p>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Traveler(s)
                    </span>{" "}
                    <span className="bg-amber">
                      {listEmployees(selectedPO?.travelDetails?.individuals)}
                    </span>
                  </p>
                </div>
              </section>
            )}

            {selectedPO?.type === "Petty Cash" &&
              selectedPO?.pettyCashDetails &&
              selectedPO?.pettyCashDetails?.map((item, i) => (
                <section
                  className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
                  key={i}
                >
                  {/* Left Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black bg-amber-50">
                        Cost Code Item:
                      </span>{" "}
                      <span className="bg-amber-50">
                        {item?.cc_id?.code + ". " + item?.cc_id?.description}
                      </span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Justification:
                      </span>{" "}
                      <span className="">{item?.justify_provision}</span>
                    </p>

                    <p className="text-sm">
                      <span className="font-semibold text-black bg-amber-50">
                        Amount:
                      </span>{" "}
                      <span className="bg-amber-50">
                        {formatNumber(item?.amount)}
                      </span>
                    </p>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <p className="text-sm flex gap-2">
                      <span className="font-semibold text-black">
                        Attached DOC:
                      </span>{" "}
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                          title="View Document"
                          onClick={() => viewDocument(selectedPO?._id)}
                        >
                          <AiOutlineFilePdf size={14} /> Docs
                        </span>
                      </span>
                    </p>
                  </div>
                </section>
              ))}

            {selectedPO?.type === "Job Card" &&
              selectedPO?.jobCardDetails &&
              selectedPO?.jobCardDetails?.map((item, i) => (
                <section
                  className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
                  key={i}
                >
                  {/* Left Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black bg-amber-50">
                        Cost Code Item:
                      </span>{" "}
                      <span className="bg-amber-50">
                        {item?.cc_id?.code + ". " + item?.cc_id?.description}
                      </span>
                    </p>

                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Part(s) to be serviced.:
                      </span>{" "}
                      <span className="">{item?.part_replaced}</span>
                    </p>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Service Description:
                      </span>{" "}
                      <span className="">{item?.description}</span>
                    </p>

                    <p className="text-sm">
                      <span className="font-semibold text-black bg-amber-50">
                        Amount:
                      </span>{" "}
                      <span className="bg-amber-50 font-extrabold">
                        {formatNumber(item?.amount)}
                      </span>
                    </p>
                    <p className="text-sm flex gap-2">
                      <span className="font-semibold text-black">
                        Attached DOC:
                      </span>{" "}
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                          title="View Document"
                          onClick={() => viewDocument(selectedPO?._id)}
                        >
                          <AiOutlineFilePdf size={14} /> Docs
                        </span>
                      </span>
                    </p>
                  </div>
                </section>
              ))}

            {selectedPO?.type === "Compensation" &&
              selectedPO?.compensationDetails && (
                <>
                  <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                    {/* Left Column */}
                    <div className="space-y-4">
                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Cost Code Item:
                        </span>{" "}
                        <span className="bg-amber-50 font-extrabold">
                          {selectedPO?.compensationDetails?.cc_id?.code +
                            ". " +
                            selectedPO?.compensationDetails?.cc_id?.description}
                        </span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Compensation Type
                        </span>{" "}
                        <span className="bg-amber-50">
                          {selectedPO?.compensationDetails?.type}
                        </span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Amount:
                        </span>{" "}
                        <span className="bg-amber-50 font-extrabold">
                          {formatNumber(
                            selectedPO?.compensationDetails?.amount
                          ) || "0.00"}
                        </span>
                      </p>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <p
                        className="text-sm"
                        hidden={
                          !selectedPO?.compensationDetails?.consultant?.name
                        }
                      >
                        <span className="font-semibold text-black bg-amber-50">
                          Recipient:
                        </span>{" "}
                        <span className="bg-amber-50">
                          {selectedPO?.compensationDetails?.consultant?.name}
                        </span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Description
                        </span>{" "}
                        <span className="bg-amber">
                          {selectedPO?.compensationDetails?.description}
                        </span>
                      </p>
                      <p className="text-sm flex gap-2">
                        <span className="font-semibold text-black">
                          Attached DOC:
                        </span>{" "}
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                            title="View Document"
                            onClick={() => viewDocument(selectedPO?._id)}
                          >
                            <AiOutlineFilePdf size={14} /> Docs
                          </span>
                        </span>
                      </p>
                    </div>
                  </section>

                  <div
                    className="border border-gray-200 rounded-md"
                    hidden={!selectedPO?.compensationDetails?.employee}
                  >
                    <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                      {/* Left Column */}
                      <div className="space-y-4">
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Full Name:
                          </span>{" "}
                          <span className="">
                            {selectedPO?.compensationDetails?.employee &&
                              `${selectedPO?.compensationDetails?.employee?.firstname} ${selectedPO?.compensationDetails?.employee?.lastname} ${selectedPO?.compensationDetails?.employee?.other_names}`}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Gender:
                          </span>{" "}
                          <span className="">
                            {selectedPO?.compensationDetails?.employee?.gender}
                          </span>
                        </p>

                        {/* <p className="text-sm">
                          <span className="font-semibold text-black">
                            {selectedPO?.compensationDetails?.employee
                              ?.wage_type == "Clock_in"
                              ? "Hourly Rate:"
                              : "Salary:"}{" "}
                          </span>{" "}
                          <span className="">
                            {
                              selectedPO?.compensationDetails?.employee
                                ?.hourly_rate
                            }
                          </span>
                        </p> */}

                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            {selectedPO?.compensationDetails?.employee
                              ?.wage_type == "clock_in"
                              ? "Hourly Rate:"
                              : "Salary:"}{" "}
                          </span>{" "}
                          <span className="">
                            {selectedPO?.compensationDetails?.employee
                              ?.wage_type == "clock_in"
                              ? selectedPO?.compensationDetails?.employee
                                  ?.hourly_rate
                              : selectedPO?.req_id?.compensationDetails
                                  ?.employee?.basic_salary}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Account Number:
                          </span>{" "}
                          <span className="">
                            {
                              selectedPO?.compensationDetails?.employee
                                ?.bank_account_number
                            }
                          </span>
                        </p>

                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Postion/Grade:
                          </span>{" "}
                          <span className="">
                            {
                              selectedPO?.compensationDetails?.employee
                                ?.grade_id?.name
                            }
                          </span>
                        </p>
                      </div>

                      {/* Right Column */}
                      <div className="space-y-4">
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Date of Birth:
                          </span>{" "}
                          <span className="">
                            {formatDate2(
                              selectedPO?.compensationDetails?.employee
                                ?.date_of_birth
                            )}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Wage Type:
                          </span>{" "}
                          <span className="">
                            {
                              selectedPO?.compensationDetails?.employee
                                ?.wage_type
                            }
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Bank Account Name:
                          </span>{" "}
                          <span className="">
                            {
                              selectedPO?.compensationDetails?.employee
                                ?.bank_account_name
                            }
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Bank Name:
                          </span>{" "}
                          <span className="">
                            {
                              selectedPO?.compensationDetails?.employee?.bank_id
                                ?.name
                            }
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Branch Name:
                          </span>{" "}
                          <span className="">
                            {
                              selectedPO?.compensationDetails?.employee
                                ?.bank_branch_id?.name
                            }
                          </span>
                        </p>
                      </div>
                    </section>
                  </div>
                </>
              )}

            {selectedPO?.type === "Other" &&
              selectedPO?.otherDetails?.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="table-auto w-full border-collapse border border-gray-300">
                    <thead className="bg-gray-200 text-black text-xs">
                      <tr>
                        <th className="border border-gray-300 px-4 py-2 text-left">
                          Cost Code
                        </th>
                        <th
                          className={`${styles.wide_tb_th} border border-gray-300 text-left`}
                        >
                          Order Description
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-right">
                          Qty
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-right">
                          Unit Price ({selectedPO.currency})
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-right">
                          Total Price ({exCurrency})
                        </th>
                      </tr>
                    </thead>
                    <tbody className="text-xs">
                      {selectedPO.otherDetails.map((item, index) => (
                        <tr key={index}>
                          <td className="border border-gray-300 px-4 py-2 font-bold">
                            {`(${item?.cc_id?.code}) ${item?.cc_id?.description}`}
                          </td>
                          <td className="border border-gray-300 px-4 py-2">
                            {item?.description}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-right">
                            {item?.quantity ?? "-"}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-right">
                            {formatNumber(item?.unit_price) ?? "-"}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-right">
                            {formatNumber(item?.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </main>

          <br />
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="amount" className={`${styles.label}`}>
                  Total Amount <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="amount"
                  value={values.amount}
                  onChange={handleChange}
                  placeholder="Ex. 4000"
                  disabled
                />
                {errors.amount && touched.amount && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.amount}
                  </span>
                )}
              </div>
              <div className="w-1/2 ">
                <label htmlFor="discount" className={`${styles.label}`}>
                  Discount
                </label>
                <Input
                  type="number"
                  id="discount"
                  value={values.discount}
                  onChange={handleChange}
                  placeholder="Ex. 200.34"
                  min={0}
                />
                {errors.discount && touched.discount && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.discount}
                  </span>
                )}
              </div>
            </section>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label
                  htmlFor="supplier_invoice_no"
                  className={`${styles.label}`}
                >
                  Supplier's Invoice Number{" "}
                  <span className="text-[red]">*</span>
                </label>
                <Input
                  type="text"
                  id="supplier_invoice_no"
                  value={values.supplier_invoice_no}
                  onChange={handleChange}
                  placeholder="Ex. INV00001"
                />
                {errors.supplier_invoice_no && touched.supplier_invoice_no && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.supplier_invoice_no}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="supplier_invoice_date" className={styles.label}>
                  Supplier's Invoice Date <span className="text-[red]">*</span>
                </label>
                <input
                  type="date"
                  id="supplier_invoice_date"
                  className={`${styles.input} !py-0.5 text-[#6c757d] ${
                    errors.supplier_invoice_date &&
                    touched.supplier_invoice_date &&
                    "border-red-500"
                  }`}
                  value={values.supplier_invoice_date}
                  onChange={handleChange}
                />
                {errors.due_date && touched.due_date && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.due_date}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="due_date" className={styles.label}>
                  Due Date <span className="text-[red]">*</span>
                </label>
                <input
                  type="date"
                  id="due_date"
                  className={`${styles.input} !py-0.5 text-[#6c757d] ${
                    errors.due_date && touched.due_date && "border-red-500"
                  }`}
                  value={values.due_date}
                  onChange={handleChange}
                />
                {errors.due_date && touched.due_date && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.due_date}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="doc" className={`${styles.label}`}>
                  Upload Invoice (pdf/image){" "}
                  <span className="text-[red]">*</span>
                </label>
                <input
                  type="file"
                  id="doc"
                  multiple
                  onChange={(event: any) => {
                    const files = Array.from(event.currentTarget.files);
                    formik.setFieldValue("doc", files); // Use formik's setFieldValue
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
            </section>
            <section className="justify-between gap-6 hidden">
              <div className="w-1/2">
                <label htmlFor="amount" className={`${styles.label}`}>
                  Total Amount <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="amount"
                  value={values.amount}
                  onChange={handleChange}
                  placeholder="Ex. 4000"
                />
                {errors.amount && touched.amount && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.amount}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label htmlFor="due_date" className={styles.label}>
                  Due Date <span className="text-[red]">*</span>
                </label>
                <input
                  type="date"
                  id="due_date"
                  className={`${styles.input} !py-0.5 text-[#6c757d] ${
                    errors.due_date && touched.due_date && "border-red-500"
                  }`}
                  value={values.due_date}
                  onChange={handleChange}
                />
                {errors.due_date && touched.due_date && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.due_date}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="doc" className={`${styles.label}`}>
                  Upload Invoice (pdf/image){" "}
                  <span className="text-[red]">*</span>
                </label>
                <input
                  type="file"
                  id="doc"
                  multiple
                  onChange={(event: any) => {
                    const files = Array.from(event.currentTarget.files);
                    formik.setFieldValue("doc", files); // Use formik's setFieldValue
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
            </section>
            <br />

            <label
              htmlFor="extra_expenses"
              className={`${styles.label} font-bold text-black`}
            >
              Extra Cost (if applicable)
            </label>
            {values.extra_expenses?.map((expense, index) => (
              <section className=" gap3" key={index}>
                <div className="flex w-11/12 gap-4">
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Description</label>
                    <Select
                      id={`description-${index}`}
                      showSearch
                      value={expense.description}
                      onChange={(value) =>
                        handleExtraExpensesChange(index, value, "description")
                      }
                      className="w-full"
                      placeholder="Select Parent Cost Code E.g Steel"
                      optionFilterProp="children"
                    >
                      <Option value="" label="choose">
                        - - - -
                      </Option>
                      {witholdingsData?.data &&
                        witholdingsData.data
                          .filter((item) => item.flag === "Extra")
                          .map((item, i) => (
                            <Option key={i} value={item.name} label={item.name}>
                              {item.name}
                            </Option>
                          ))}
                    </Select>
                  </div>

                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Amount</label>
                    <Input
                      type="number"
                      name="amount"
                      value={expense.amount}
                      placeholder="Ex: 350.34"
                      onChange={(e) =>
                        handleExtraExpensesChange(
                          index,
                          e.target.value,
                          "amount"
                        )
                      }
                      // min={0}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 mt-4">
                  <button
                    type="button"
                    hidden={index == 0}
                    className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={() => removeExtraExpenses(index)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={addExtraExpenses}
                  >
                    +
                  </button>
                </div>
              </section>
            ))}

            <br />
            <label
              htmlFor="withholdings"
              className={`${styles.label} font-bold text-black`}
            >
              GRA Tax Withholding (if applicable)
            </label>

            {values.withholdings_gra?.map((withholding, index) => (
              <section className="flex gap-3" key={index}>
                <div className="flex w-11/12 gap-4">
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Description</label>
                    <Select
                      id={`description-${index}`}
                      showSearch
                      value={withholding.description}
                      onChange={(value) =>
                        handleWithholdingsGRAChange(index, value, "description")
                      }
                      className="w-full"
                      placeholder="Select Parent Cost Code E.g Steel"
                      optionFilterProp="children"
                    >
                      <Option value="" label="choose">
                        - - - -
                      </Option>
                      {witholdingsData?.data &&
                        witholdingsData.data
                          .filter((item) => item.flag === "GRA")
                          .map((item, i) => (
                            <Option key={i} value={item.name} label={item.name}>
                              {item.name}
                            </Option>
                          ))}
                    </Select>
                  </div>

                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Amount</label>
                    <Input
                      type="number"
                      name="amount"
                      value={withholding.amount}
                      placeholder="Ex: 350.34"
                      onChange={(e) =>
                        handleWithholdingsGRAChange(
                          index,
                          e.target.value,
                          "amount"
                        )
                      }
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 mt-4">
                  <button
                    type="button"
                    hidden={index == 0}
                    className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={() => removeWithholdingsGRA(index)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={addWithholdingsGRA}
                  >
                    +
                  </button>
                </div>
              </section>
            ))}

            <br />
            <label
              htmlFor="withholdings"
              className={`${styles.label} font-bold text-black`}
            >
              Internal Withholding (if applicable)
            </label>
            {values.withholdings?.map((withholding, index) => (
              <section className="flex gap-3" key={index}>
                <div className="flex w-11/12 gap-4">
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Description</label>
                    <Select
                      id={`description-${index}`}
                      showSearch
                      value={withholding.description} // Bind the selected value
                      onChange={(value) =>
                        handleWithholdingsChange(index, value, "description")
                      } // Update the description field
                      className="w-full"
                      placeholder="Select Parent Cost Code E.g Steel"
                      optionFilterProp="children" // Enables filtering based on option text
                    >
                      <Option value="" label="choose">
                        - - - -
                      </Option>
                      {witholdingsData?.data &&
                        witholdingsData.data
                          .filter((item) => item.flag === "Internal")
                          .map((item, i) => (
                            <Option key={i} value={item.name} label={item.name}>
                              {item.name}
                            </Option>
                          ))}
                    </Select>
                  </div>

                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Amount</label>
                    <Input
                      type="number"
                      name="amount"
                      value={withholding.amount}
                      placeholder="Ex: 350.34"
                      onChange={(e) =>
                        handleWithholdingsChange(
                          index,
                          e.target.value,
                          "amount"
                        )
                      }
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 mt-4">
                  <button
                    type="button"
                    hidden={index == 0}
                    className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={() => removeWithholdings(index)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={addWithholdings}
                  >
                    +
                  </button>
                </div>
              </section>
            ))}

            <section className="flex justify-between">
              <div>
                <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
                  <button
                    type="submit"
                    className={`${styles.small_btn} `}
                    disabled={isLoading}
                  >
                    {isLoading ? "Please wait" : "Save"}
                  </button>
                </div>
              </div>
              {/* Right Column */}
              <div className="space-y-4 border rounded-md p-2 w-[50%]">
                <p className="text-sm text-black font-semibold flex justify-between">
                  Sub Total:
                  <span className="font-semibold text-right">
                    {formatNumber(selectedPO?.total_amount) || "0.00"}
                  </span>
                </p>
                <p className="text-sm text-black font-semibold flex justify-between">
                  Discount:
                  <span className="font-semibold text-right">
                    {values.discount
                      ? `(${formatNumber(values.discount)})`
                      : `(${0})`}
                  </span>
                </p>
                {values?.extra_expenses?.map((expense, i) => (
                  <p
                    className="text-sm text-black font-semibold flex justify-between"
                    key={i}
                  >
                    {expense?.description}:
                    <span className="font-semibold text-right">
                      {expense?.amount
                        ? `${formatNumber(expense.amount)}`
                        : "0"}
                    </span>
                  </p>
                ))}
                {values?.withholdings_gra?.map((expense, i) => (
                  <p
                    className="text-sm text-black font-semibold flex justify-between"
                    key={i}
                  >
                    {expense?.description}:
                    <span className="font-semibold text-right">
                      {expense?.amount
                        ? `(${formatNumber(expense.amount)})`
                        : "(0)"}
                    </span>
                  </p>
                ))}
                {values?.withholdings?.map((expense, i) => (
                  <p
                    className="text-sm text-black font-semibold flex justify-between"
                    key={i}
                  >
                    {expense?.description}:
                    <span className="font-semibold text-right">
                      {expense?.amount
                        ? `(${formatNumber(expense.amount)})`
                        : "(0)"}
                    </span>
                  </p>
                ))}

                <hr />
                <p className="text-sm text-black font-bold flex justify-between ">
                  Net Total({exCurrency}):
                  <span className="font-extrabold text-right">
                    {/* {formatNumber(
                      calculateFinalAmount(
                        selectedPO?.total_amount || 0,
                        values?.extra_expenses || [],
                        values?.withholdings || [],
                        values?.withholdings_gra || []
                      )
                    )} */}
                    {calculateFinalAmount({
                      amount: values.amount,
                      discount: values.discount,
                      extra_expenses: values.extra_expenses,
                      withholdings: values.withholdings,
                      withholdings_gra: values.withholdings_gra,
                    })}
                  </span>
                </p>
              </div>
            </section>
            <br />
          </form>
        </div>
      </div>
    </div>
  );
};

export default InvoiceProcessing;
