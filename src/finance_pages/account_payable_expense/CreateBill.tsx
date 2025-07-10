import { formatNumber, formatDate2 } from "../../utils/helperFunction";
import { useFetchWithholdingsQuery } from "../../redux/features/finance/witholdings";
import { useCreateExpenseBillMutation } from "../../redux/features/finance/expense_payable";
import { useFetchRequisitionsWithoutInvoiceQuery } from "../../redux/features/finance/requisitions";

import React, { useState, useEffect } from "react";
import { useFormik, FieldArray, FormikProvider } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import axios from "axios";
import {
  Input,
  Select,
  DatePicker,
  Upload,
  Button,
  Checkbox,
  InputNumber,
  Switch,
  Descriptions,
  Alert,
} from "antd";
import {
  PlusOutlined,
  DeleteOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { AiOutlineFilePdf } from "react-icons/ai";
import dayjs from "dayjs";

const { Option } = Select;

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

// --- Enhanced Yup Validation Schema ---
const schema = Yup.object().shape({
  req_id: Yup.string().required("An Expense Requisition must be selected."),
  supplier_invoice_no: Yup.string().required(
    "Supplier invoice number is required."
  ),
  supplier_invoice_date: Yup.date()
    .required("Supplier invoice date is required.")
    .nullable(),
  due_date: Yup.date().required("Payment due date is required.").nullable(),
  doc: Yup.array()
    .min(1, "At least one invoice document is required.")
    .required("Invoice document is required."),
  amount: Yup.number().min(0.01, "Subtotal must be greater than zero."),
  discount: Yup.number().min(0, "Discount cannot be negative."),
  is_partial_invoice: Yup.boolean(),
  selected_items: Yup.array().when("is_partial_invoice", {
    is: true,
    then: (schema) =>
      schema.test(
        "at-least-one-checked",
        "For a partial invoice, you must select at least one item to bill.",
        (items) =>
          items &&
          items.some(
            (item) => item.checked && parseFloat(item.quantity_to_invoice) > 0
          )
      ),
  }),
});

// --- Calculation Logic ---
function calculateFinalAmount(values) {
  let baseAmount =
    parseFloat(values.amount || "0") - parseFloat(values.discount || "0");
  const extraExpensesTotal = values.extra_expenses.reduce(
    (sum, expense) => sum + parseFloat(expense.amount || "0"),
    0
  );
  baseAmount += extraExpensesTotal;
  const withholdingsTotal = values.withholdings.reduce(
    (sum, withholding) => sum + parseFloat(withholding.amount || "0"),
    0
  );
  const withholdingsGRATotal = values.withholdings_gra.reduce(
    (sum, withholding) => sum + parseFloat(withholding.amount || "0"),
    0
  );
  baseAmount -= withholdingsTotal + withholdingsGRATotal;
  return formatNumber(baseAmount);
}

// --- The Transformed Component ---
const CreateBill = ({ setOpen, refetch }) => {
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
            text: "Please allow popups for this site.",
            icon: "warning",
          });
          return;
        }
        popup.document.write(
          "<html><head><title>Documents</title></head><body><h1>Available Documents</h1><div style='display: flex; flex-direction: column;'>"
        );
        documents.forEach((doc, index) => {
          const { base64, mimeType, name } = doc;
          if (base64) {
            try {
              const byteCharacters = atob(base64.split(",")[1] || base64);
              const byteNumbers = Array.from(byteCharacters, (char) =>
                char.charCodeAt(0)
              );
              const byteArray = new Uint8Array(byteNumbers);
              const blob = new Blob([byteArray], {
                type: mimeType || "application/pdf",
              });
              const blobUrl = URL.createObjectURL(blob);
              popup.document.write(
                `<div style="margin-bottom: 20px;"><h3>${
                  name || `Document ${index + 1}`
                }</h3><embed src="${blobUrl}" type="${
                  mimeType || "application/pdf"
                }" width="800" height="600" /></div>`
              );
              setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
            } catch (error) {
              popup.document.write(
                `<div><p>Error opening document ${doc.id}</p></div>`
              );
            }
          }
        });
        popup.document.write("</div></body></html>");
        popup.document.close();
      } else {
        Swal.fire({
          title: "No Documents",
          text: "No documents are available for this requisition.",
          icon: "info",
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Oops...",
        text: error?.response?.data?.error || "Something went wrong!",
        icon: "error",
      });
    }
  };

  const { data: expenseData, refetch: refetchExpenseData } =
    useFetchRequisitionsWithoutInvoiceQuery(
      {
        page: 1,
        limit: -1,
        searchTerm,
        sortField: "createdAt",
        sortOrder: "desc",
        status: "Approved",
      },
      { refetchOnFocus: true, refetchOnMountOrArgChange: true }
    );
  const { data: witholdingsData } = useFetchWithholdingsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    flag: "",
  });
  const [createBill, { data, isSuccess, isLoading, error }] =
    useCreateExpenseBillMutation();

  const formik = useFormik({
    initialValues: {
      req_id: "",
      supplier_invoice_no: "",
      supplier_invoice_date: null,
      due_date: null,
      amount: "0",
      discount: "0",
      is_partial_invoice: false,
      selected_items: [],
      extra_expenses: [],
      withholdings: [],
      withholdings_gra: [],
      doc: [],
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const formData = new FormData();
      values.doc.forEach((file) =>
        formData.append("files", file.originFileObj)
      );
      formData.append("req_id", values.req_id);
      formData.append("supplier_invoice_no", values.supplier_invoice_no);
      formData.append(
        "supplier_invoice_date",
        dayjs(values.supplier_invoice_date).format("YYYY-MM-DD")
      );
      formData.append("due_date", dayjs(values.due_date).format("YYYY-MM-DD"));
      formData.append("amount", values.amount.toString());
      formData.append("discount", values.discount.toString());

      if (
        values.is_partial_invoice &&
        selectedPO?.requireReceipt &&
        selectedPO?.type === "Other"
      ) {
        const items_to_bill = values.selected_items
          .filter(
            (item) => item.checked && parseFloat(item.quantity_to_invoice) > 0
          )
          .map((item) => ({
            expense_item_id: item.expense_item_id,
            cc_id: item.cc_id,
            description: item.description,
            quantity_to_invoice: parseFloat(item.quantity_to_invoice),
            unit_price: parseFloat(item.unit_price),
          }));
        formData.append("is_partial_invoice", "true");
        formData.append("selected_items", JSON.stringify(items_to_bill));
      }
      formData.append(
        "extras",
        JSON.stringify(values.extra_expenses.filter((item) => item.description))
      );
      formData.append(
        "withholdings",
        JSON.stringify(values.withholdings.filter((item) => item.description))
      );
      formData.append(
        "taxes",
        JSON.stringify(
          values.withholdings_gra.filter((item) => item.description)
        )
      );

      const result = await Swal.fire({
        title: "Confirm Submission",
        text: "You are about to create a bill for this expense. Do you want to proceed?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#28a745",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, Submit Bill",
      });
      if (result.isConfirmed) await createBill(formData);
    },
  });


  const { values, errors, touched, handleChange, handleSubmit, setFieldValue } =
    formik;


  useEffect(() => {
    if (isSuccess) {
      Swal.fire({
        title: data?.message || "Bill created successfully.",
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
      }).then(() => {
        setOpen(false);
        refetch();
        refetchExpenseData();
      });
    }
    if (error) {
      const errorData = error as any;
      Swal.fire({
        title: "Oops...",
        text: errorData?.data?.error || "Something went wrong!",
        icon: "error",
        confirmButtonColor: "#727cf5",
      });
    }
  }, [isSuccess, error, data, setOpen, refetch, refetchExpenseData]);

  const handleReqSelectionChange = (value) => {
    const newSelectedReq = expenseData?.data.find((req) => req._id === value);
    setSelectedPO(newSelectedReq);
    formik.resetForm({
      values: {
        ...formik.initialValues,
        req_id: value,
        amount: newSelectedReq?.total_amount?.toFixed(2) || "0",
      },
    });
  };

  console.log("selectedPO",selectedPO)
  const handleTogglePartialInvoice = () => {
    const newPartialState = !values.is_partial_invoice;  
    setFieldValue("is_partial_invoice", newPartialState);
  
    setTimeout(() => {
      if (newPartialState) {
        const itemsForForm =
          selectedPO?.otherDetails?.map((item) => ({
            expense_item_id: item._id,
            cc_id: item.cc_id._id,
            description: item.description,
            unit_price: item.unit_price,
            quantity_available_for_invoicing: item.quantity_available_for_invoicing,
            quantity_to_invoice: item.quantity_available_for_invoicing,
            checked: true,
          })) || [];
  
        setFieldValue("selected_items", itemsForForm, true);
  
        const newTotal = itemsForForm.reduce(
          (sum, item) =>
            sum +
            (parseFloat(item.quantity_to_invoice) || 0) *
              (parseFloat(item.unit_price) || 0),
          0
        );
  
        setFieldValue("amount", newTotal.toFixed(2));
      } else {
        // Reset
        setFieldValue("selected_items", [], true);
        setFieldValue("amount", selectedPO?.total_amount?.toFixed(2) || "0");
      }
    }, 0);
  };
  
  const handleItemChange = (index, field, value) => {
    const updatedItems = values.selected_items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    const newTotal = updatedItems
      .filter((item) => item.checked)
      .reduce(
        (sum, item) =>
          sum +
          (parseFloat(item.quantity_to_invoice) || 0) *
            (parseFloat(item.unit_price) || 0),
        0
      );
    setFieldValue("selected_items", updatedItems);
    setFieldValue("amount", newTotal.toFixed(2));
  };

  const handleAdjustmentChange = (index, value, name, arrayName) => {
    const selectedItem = witholdingsData?.data.find(
      (item) => item.name === value
    );
    const baseCalcAmount =
      parseFloat(values.amount || "0") - parseFloat(values.discount || "0");
    if (name === "description") {
      setFieldValue(`${arrayName}[${index}].description`, value);
      setFieldValue(`${arrayName}[${index}].id`, selectedItem?._id || "");
      if (
        arrayName === "extra_expenses" &&
        selectedItem &&
        /vat/i.test(selectedItem.name) &&
        selectedItem.rate >= 15
      ) {
        const otherExpensesTotal = values.extra_expenses
          .filter((_, i) => i !== index)
          .reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const baseAmountForVat = baseCalcAmount + otherExpensesTotal;
        const vatAmount = Number(
          ((selectedItem.rate * baseAmountForVat) / 100).toFixed(2)
        );
        setFieldValue(`${arrayName}[${index}].amount`, vatAmount);
      } else {
        const normalAmount =
          Number(((selectedItem?.rate * baseCalcAmount) / 100).toFixed(2)) ||
          "";
        setFieldValue(`${arrayName}[${index}].amount`, normalAmount);
      }
    } else {
      setFieldValue(`${arrayName}[${index}].${name}`, value);
    }
  };

  const handleClose = (e) => {
    if (e.target === e.currentTarget) setOpen(false);
  };
  const exCurrency = selectedPO?.currency || "---";
  const labelStyles = "block text-sm font-medium text-gray-700 mb-1";
  const errorMsgStyles = "text-red-500 text-xs mt-1";
  const canDoPartial =
    selectedPO?.requireReceipt && selectedPO?.type === "Other";

  const DynamicFieldSection = ({ name, title, flag, arrayHelpers }) => (
    <div>
      <label className={`${labelStyles} font-semibold`}>{title}</label>
      {values[name].map((item, index) => (
        <div key={index} className="flex items-center gap-2 mb-2">
          <Input.Group compact className="flex-1">
            <Select
              showSearch
              value={item.description || undefined}
              placeholder="Select Description"
              style={{ width: "60%" }}
              onChange={(val) =>
                handleAdjustmentChange(index, val, "description", name)
              }
              optionFilterProp="children"
            >
              {witholdingsData?.data
                ?.filter((d) => d.flag === flag)
                .map((d) => (
                  <Option key={d._id} value={d.name}>
                    {d.name}
                  </Option>
                ))}
            </Select>
            <Input
              type="number"
              style={{ width: "40%" }}
              placeholder="Amount"
              value={item.amount}
              onChange={(e) =>
                handleAdjustmentChange(index, e.target.value, "amount", name)
              }
            />
          </Input.Group>
          <Button
            icon={<DeleteOutlined />}
            danger
            onClick={() => arrayHelpers.remove(index)}
          />
        </div>
      ))}
      <Button
        type="dashed"
        onClick={() =>
          arrayHelpers.push({ id: "", description: "", amount: "" })
        }
        icon={<PlusOutlined />}
      >
        Add Item
      </Button>
    </div>
  );


  return (
    <div
      className="fixed inset-0 z-[1000] flex justify-end bg-black bg-opacity-60"
      onClick={handleClose}
    >
      <div className="w-full max-w-6xl h-full bg-white shadow-2xl flex flex-col">
        <header className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Create New Expense Bill
          </h2>
          <button
            onClick={() => setOpen(false)}
            className="text-gray-500 hover:text-gray-800 text-2xl"
          >
            ×
          </button>
        </header>
        <FormikProvider value={formik}>
          <form className="flex-1 flex overflow-hidden" onSubmit={handleSubmit}>
            <main className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-6">
              <fieldset className="p-4 border rounded-md bg-white">
                <legend className="px-2 text-sm font-semibold">
                  1. Select Expense Requisition
                </legend>
                <Select
                  showSearch
                  placeholder="Search and select an Expense Requisition..."
                  className="w-full"
                  value={values.req_id || undefined}
                  onChange={handleReqSelectionChange}
                  onSearch={(val) => setSearchTerm(val)}
                  optionFilterProp="label"
                  filterOption={false}
                >
                  {expenseData?.data.map((req) => (
                    <Option
                      key={req._id}
                      value={req._id}
                      label={`${req.expense_req_no} - ${req.type}`}
                    >{`${req.expense_req_no} - ${req.type} ${
                      req.requireReceipt ? `(Receipt Required) ** ${req.status}` : ""
                    }`}</Option>
                  ))}
                </Select>
                {errors.req_id && touched.req_id && (
                  <p className={errorMsgStyles}>{errors.req_id}</p>
                )}
              </fieldset>

              {selectedPO && (
                <>
                  <fieldset className="p-4 border rounded-md bg-white">
                    <legend className="px-2 text-sm font-semibold">
                      2. Expense Details
                    </legend>
                    {/* --- All your conditional expense detail views are preserved here --- */}
                    {/* Travel */}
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
                              {formatNumber(selectedPO?.fuelDetails?.amount) ||
                                "0.00"}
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
                    {/* Travel */}
                    {selectedPO?.type === "Travel" &&
                      selectedPO?.travelDetails && (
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
                                {formatNumber(
                                  selectedPO?.travelDetails?.amount
                                ) || "0.00"}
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
                                {listEmployees(
                                  selectedPO?.travelDetails?.individuals
                                )}
                              </span>
                            </p>
                          </div>
                        </section>
                      )}
                    {/* job card */}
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
                                {item?.cc_id?.code +
                                  ". " +
                                  item?.cc_id?.description}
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
                    {/* Compensation */}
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
                                  {selectedPO?.compensationDetails?.cc_id
                                    ?.code +
                                    ". " +
                                    selectedPO?.compensationDetails?.cc_id
                                      ?.description}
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
                                  !selectedPO?.compensationDetails?.consultant
                                    ?.name
                                }
                              >
                                <span className="font-semibold text-black bg-amber-50">
                                  Recipient:
                                </span>{" "}
                                <span className="bg-amber-50">
                                  {
                                    selectedPO?.compensationDetails?.consultant
                                      ?.name
                                  }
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
                                    onClick={() =>
                                      viewDocument(selectedPO?._id)
                                    }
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
                                    {selectedPO?.compensationDetails
                                      ?.employee &&
                                      `${selectedPO?.compensationDetails?.employee?.firstname} ${selectedPO?.compensationDetails?.employee?.lastname} ${selectedPO?.compensationDetails?.employee?.other_names}`}
                                  </span>
                                </p>
                                <p className="text-sm">
                                  <span className="font-semibold text-black">
                                    Gender:
                                  </span>{" "}
                                  <span className="">
                                    {
                                      selectedPO?.compensationDetails?.employee
                                        ?.gender
                                    }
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
                                      ? selectedPO?.compensationDetails
                                          ?.employee?.hourly_rate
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
                                      selectedPO?.compensationDetails?.employee
                                        ?.bank_id?.name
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
                    {/* Other type table is handled below */}
                  </fieldset>

                  {canDoPartial ? (
                    <fieldset className="p-4 border rounded-md bg-white">
                      <div className="flex justify-between items-center">
                        <legend className="px-2 text-sm font-semibold">
                          3. Items to Bill
                        </legend>
                        <div className="flex items-center gap-2">
                          <label className="text-sm font-bold">
                            Create Partial Invoice
                          </label>
                          <Switch
                            checked={values.is_partial_invoice}
                            onChange={handleTogglePartialInvoice}
                            className="bg-gray-500"
                          />
                        </div>
                      </div>
                      <div className="border rounded-lg overflow-hidden mt-4">
                        <table className="min-w-full text-sm">
                          <thead className="bg-gray-100">
                            <tr className="text-left text-gray-600">
                              {values.is_partial_invoice && (
                                <th className="p-2 w-10">Bill</th>
                              )}
                              <th className="p-2">Description</th>
                              <th className="p-2 text-center">Qty Avail. to Invoice</th>
                              <th className="p-2 text-right">Unit Price</th>
                              {values.is_partial_invoice ? (
                                <>
                                  <th className="p-2 w-32">Qty to Invoice</th>
                                  <th className="p-2 text-right">Line Total</th>
                                </>
                              ) : (
                                <th className="p-2 text-right">Line Total</th>
                              )}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 text-xs">
                            {values.is_partial_invoice
                              ? values.selected_items.map((item, index) => (
                                  <tr key={index}>
                                    <td className="p-2 text-center">
                                      <Checkbox
                                        checked={item.checked}
                                        onChange={(e) =>
                                          handleItemChange(
                                            index,
                                            "checked",
                                            e.target.checked
                                          )
                                        }
                                      />
                                    </td>
                                    <td className="p-2">{item.description}</td>
                                    <td className="p-2 text-center">
                                      {item.quantity_available_for_invoicing}
                                    </td>
                                    <td className="p-2 text-right">
                                      {formatNumber(item.unit_price)}
                                    </td>
                                    <td className="p-2">
                                      <InputNumber
                                        min={0}
                                        max={
                                          item.quantity_available_for_invoicing
                                        }
                                        value={item.quantity_to_invoice}
                                        onChange={(val) =>
                                          handleItemChange(
                                            index,
                                            "quantity_to_invoice",
                                            val
                                          )
                                        }
                                        className="w-full"
                                        disabled={!item.checked}
                                      />
                                    </td>
                                    <td className="p-2 text-right font-semibold">
                                      {formatNumber(
                                        (item.quantity_to_invoice || 0) *
                                          (item.unit_price || 0)
                                      )}
                                    </td>
                                  </tr>
                                ))
                              : (selectedPO.otherDetails || []).map((item) => (
                                  <tr key={item?._id}>
                                    <td className="p-2">{item.description}</td>
                                    <td className="p-2 text-center">
                                      {item.quantity}
                                    </td>
                                    <td className="p-2 text-right">
                                      {formatNumber(item.unit_price)}
                                    </td>
                                    <td className="p-2 text-right font-semibold">
                                      {formatNumber(item.amount)}
                                    </td>
                                  </tr>
                                ))}
                          </tbody>
                        </table>
                      </div>
                      {touched.selected_items && errors.selected_items && (
                        <p className={errorMsgStyles}>
                          {errors.selected_items as string}
                        </p>
                      )}
                    </fieldset>
                  ) : (
                    selectedPO.type === "Other" && (
                      <fieldset className="p-4 border rounded-md bg-white">
                        <legend className="px-2 text-sm font-semibold">
                          3. Items
                        </legend>
                        <div className="border rounded-lg overflow-hidden mt-4">
                          <table className="min-w-full text-sm">
                            <thead className="bg-gray-100">
                              <tr className="text-left text-gray-600">
                                <th className="p-2">Description</th>
                                <th className="p-2 text-center">Qty</th>
                                <th className="p-2 text-right">Unit Price</th>
                                <th className="p-2 text-right">Line Total</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-xs">
                              {(selectedPO.otherDetails || []).map((item) => (
                                <tr key={item?._id}>
                                  <td className="p-2">{item.description}</td>
                                  <td className="p-2 text-center">
                                    {item.quantity}
                                  </td>
                                  <td className="p-2 text-right">
                                    {formatNumber(item.unit_price)}
                                  </td>
                                  <td className="p-2 text-right font-semibold">
                                    {formatNumber(item.amount)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </fieldset>
                    )
                  )}

                  <fieldset className="p-4 border rounded-md bg-white">
                    <legend className="px-2 text-sm font-semibold">
                      {canDoPartial ? "4" : "3"}. Enter Invoice Details
                    </legend>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="supplier_invoice_no"
                          className={labelStyles}
                        >
                          Supplier Invoice #
                        </label>
                        <Input
                          id="supplier_invoice_no"
                          name="supplier_invoice_no"
                          value={values.supplier_invoice_no}
                          onChange={handleChange}
                        />
                        {errors.supplier_invoice_no &&
                          touched.supplier_invoice_no && (
                            <p className={errorMsgStyles}>
                              {errors.supplier_invoice_no}
                            </p>
                          )}
                      </div>
                      <div>
                        <label
                          htmlFor="supplier_invoice_date"
                          className={labelStyles}
                        >
                          Invoice Date
                        </label>
                        <DatePicker
                          id="supplier_invoice_date"
                          className="w-full"
                          value={
                            values.supplier_invoice_date
                              ? dayjs(values.supplier_invoice_date)
                              : null
                          }
                          onChange={(date) =>
                            setFieldValue("supplier_invoice_date", date)
                          }
                        />
                        {errors.supplier_invoice_date &&
                          touched.supplier_invoice_date && (
                            <p className={errorMsgStyles}>
                              {errors.supplier_invoice_date as string}
                            </p>
                          )}
                      </div>
                      <div>
                        <label htmlFor="due_date" className={labelStyles}>
                          Payment Due Date
                        </label>
                        <DatePicker
                          id="due_date"
                          className="w-full"
                          value={
                            values.due_date ? dayjs(values.due_date) : null
                          }
                          onChange={(date) => setFieldValue("due_date", date)}
                        />
                        {errors.due_date && touched.due_date && (
                          <p className={errorMsgStyles}>
                            {errors.due_date as string}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="doc" className={labelStyles}>
                          Upload Invoice Document(s)
                        </label>
                        <Upload
                          multiple
                          beforeUpload={() => false}
                          fileList={values.doc}
                          onChange={(info) =>
                            setFieldValue("doc", info.fileList)
                          }
                        >
                          <Button icon={<UploadOutlined />}>
                            Click to Upload
                          </Button>
                        </Upload>
                        {errors.doc && touched.doc && (
                          <p className={errorMsgStyles}>
                            {errors.doc as string}
                          </p>
                        )}
                      </div>
                    </div>
                  </fieldset>

                  <fieldset className="p-4 border rounded-md bg-white">
                    <legend className="px-2 text-sm font-semibold">
                      {canDoPartial ? "5" : "4"}. Financial Adjustments
                    </legend>
                    <div className="space-y-4">
                      <FieldArray
                        name="extra_expenses"
                        render={(arrayHelpers) => (
                          <DynamicFieldSection
                            name="extra_expenses"
                            title="Extra Costs"
                            flag="Extra"
                            arrayHelpers={arrayHelpers}
                          />
                        )}
                      />
                      <FieldArray
                        name="withholdings_gra"
                        render={(arrayHelpers) => (
                          <DynamicFieldSection
                            name="withholdings_gra"
                            title="GRA Tax Withholdings"
                            flag="GRA"
                            arrayHelpers={arrayHelpers}
                          />
                        )}
                      />
                      <FieldArray
                        name="withholdings"
                        render={(arrayHelpers) => (
                          <DynamicFieldSection
                            name="withholdings"
                            title="Internal Withholdings"
                            flag="Internal"
                            arrayHelpers={arrayHelpers}
                          />
                        )}
                      />
                    </div>
                  </fieldset>
                </>
              )}
            </main>
            <aside className="w-1/3 border-l bg-white p-6 overflow-y-auto">
              {selectedPO && (
                <>
                  <div className="border-b border-b-gray-300 pb-6">
                    {selectedPO.supplier_id && (
                      <Descriptions
                        title="Supplier Information"
                        bordered
                        column={1}
                        size="small"
                        labelStyle={{ fontWeight: 600 }}
                      >
                        <Descriptions.Item label="Name">
                          {selectedPO.supplier_id?.name || "-"}
                        </Descriptions.Item>
                        <Descriptions.Item label="Email">
                          {selectedPO.supplier_id?.contact_email || "-"}
                        </Descriptions.Item>
                        <Descriptions.Item label="Phone">
                          {selectedPO.supplier_id?.contact_number || "-"}
                        </Descriptions.Item>
                        <Descriptions.Item label="Address">
                          {selectedPO.supplier_id?.address || "-"}
                        </Descriptions.Item>
                      </Descriptions>
                    )}
                  </div>
                  <div className="sticky mt-5 top-6">
                    <h3 className="text-lg font-bold border-b pb-2 mb-4">
                      Financial Summary
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Subtotal:</span>
                        <Input
                          disabled
                          value={formatNumber(values.amount)}
                          className="text-right font-semibold"
                          style={{ width: "50%" }}
                        />
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Discount:</span>
                        <Input
                          type="number"
                          name="discount"
                          value={values.discount}
                          onChange={handleChange}
                          className="text-right"
                          style={{ width: "50%" }}
                        />
                      </div>
                      <hr className="my-3" />
                      {values.extra_expenses.length > 0 && (
                        <div className="text-gray-600 font-semibold">
                          Extra Costs:
                        </div>
                      )}
                      {values.extra_expenses.map((exp, i) => (
                        <div key={i} className="flex justify-between pl-4">
                          {exp.description || "Item"}:{" "}
                          <span>{formatNumber(exp.amount)}</span>
                        </div>
                      ))}
                      {(values.withholdings_gra.length > 0 ||
                        values.withholdings.length > 0) && (
                        <div className="text-gray-600 font-semibold mt-2">
                          Deductions:
                        </div>
                      )}
                      {values.withholdings_gra.map((wh, i) => (
                        <div key={i} className="flex justify-between pl-4">
                          {wh.description || "Item"}:{" "}
                          <span className="text-red-600">
                            ({formatNumber(wh.amount)})
                          </span>
                        </div>
                      ))}
                      {values.withholdings.map((wh, i) => (
                        <div key={i} className="flex justify-between pl-4">
                          {wh.description || "Item"}:{" "}
                          <span className="text-red-600">
                            ({formatNumber(wh.amount)})
                          </span>
                        </div>
                      ))}
                      <hr className="my-3 border-t-2 border-gray-300" />
                      <div className="flex justify-between text-base font-bold">
                        <span>Net Total ({exCurrency}):</span>
                        <span>{calculateFinalAmount(values)}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </aside>
          </form>
        </FormikProvider>
        <footer className="p-4 bg-gray-100 border-t flex justify-end items-center">
          <Button onClick={() => setOpen(false)} className="mr-3">
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={() => handleSubmit()}
            loading={isLoading}
            disabled={!selectedPO || isLoading}
            className="!bg-[#99002E] hover:!bg-[#99001B]"
          >
            Submit Bill
          </Button>
        </footer>
      </div>
    </div>
  );
};

export default CreateBill;
