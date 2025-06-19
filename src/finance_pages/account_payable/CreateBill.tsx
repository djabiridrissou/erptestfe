import { formatNumber } from "../../utils/helperFunction";
import { useCreateBillMutation } from "@/redux/features/finance/accounts_payable";
import { useFetchWithholdingsQuery } from "@/redux/features/finance/witholdings";
import { useFetchGRWithoutInvoiceQuery } from "@/redux/features/inventory/receive";

import React, { useState, useEffect } from "react";
import { useFormik, FieldArray, FormikProvider } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import {
  Input,
  Select,
  DatePicker,
  Upload,
  Button,
  Checkbox,
  InputNumber,
  Switch,
  Card,
  Descriptions,
  Alert,
} from "antd";
import {
  PlusOutlined,
  DeleteOutlined,
  UploadOutlined,
  SnippetsOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

const { Option } = Select;

// --- Enhanced Yup Validation Schema ---
const schema = Yup.object().shape({
  pr_id: Yup.string().required("A Goods Received Note must be selected."),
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

// --- Your Original Calculation Logic (Unchanged) ---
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

const CreateBill = ({ setOpen, refetch }) => {
  const [selectedPO, setSelectedPO] = useState(null);
  const [calculatedPrice, setCalculatedPrice] = useState(0);

    console.log("selectedPO", selectedPO);

  const { data: grData, refetch: refetchGrData } =
    useFetchGRWithoutInvoiceQuery(
      { limit: -1 },
      { refetchOnFocus: true, refetchOnMountOrArgChange: true }
    );
  const { data: witholdingsData } = useFetchWithholdingsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
    flag: "",
  });
  const [createBill, { data, isSuccess, isLoading, error }] =
    useCreateBillMutation();

  const formik = useFormik({
    initialValues: {
      pr_id: "",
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

      formData.append("pr_id", values.pr_id);
      formData.append("supplier_invoice_no", values.supplier_invoice_no);
      formData.append(
        "supplier_invoice_date",
        dayjs(values.supplier_invoice_date).format("YYYY-MM-DD")
      );
      formData.append("due_date", dayjs(values.due_date).format("YYYY-MM-DD"));
      formData.append("amount", values.amount.toString());
      formData.append("discount", values.discount.toString());

      if (values.is_partial_invoice) {
        const items_to_bill = values.selected_items
          .filter(
            (item) => item.checked && parseFloat(item.quantity_to_invoice) > 0
          )
          .map((item) => ({
            product_code: item.product_id,
            quantity_to_invoice: parseFloat(item.quantity_to_invoice),
            price: parseFloat(item.unit_price),
          }));

        formData.append(
          "is_partial_invoice",
          values.is_partial_invoice.toString()
        );
        formData.append("selected_items", JSON.stringify(items_to_bill));
      }

      formData.append(
        "extra_expenses",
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
      await createBill(formData);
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
        showConfirmButton: true,
      }).then(() => {
        setOpen(false);
        refetch();
        refetchGrData();
      });
    }
    if (error) {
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
  }, [isSuccess, error, data, setOpen, refetch, refetchGrData]);

  useEffect(() => {
    const discountedAmount =
      parseFloat(values.amount || "0") - parseFloat(values.discount || "0");
    setCalculatedPrice(discountedAmount);
  }, [values.amount, values.discount]);

  const handleGrSelectionChange = (value) => {
    const newSelectedPO = grData?.data.find((gr) => gr._id === value);
    setSelectedPO(newSelectedPO);
    formik.resetForm({
      values: {
        ...formik.initialValues,
        pr_id: value,
        amount:
          newSelectedPO?.invoice_status?.total_available_amount?.toFixed(2) ||
          "0",
      },
    });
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

  const handleTogglePartialInvoice = () => {
    const newPartialState = !values.is_partial_invoice;
    setFieldValue("is_partial_invoice", newPartialState);

    if (newPartialState) {
      const itemsForForm =
        selectedPO?.available_items.map((item) => ({
          product_id: item.product_code,
          description: item.description,
          pat_number: item.pat_number,
          unit_price: item.unit_price,
          quantity_available_for_invoicing:
            item.quantity_available_for_invoicing,
          quantity_to_invoice: item.quantity_available_for_invoicing,
          checked: true,
          quantity_ordered: item.quantity_ordered,
          quantity_received: item.quantity_received,
        })) || [];

      setFieldValue("selected_items", itemsForForm, false);
      const newTotal = itemsForForm.reduce(
        (sum, item) =>
          sum +
          (parseFloat(item.quantity_to_invoice) || 0) *
            (parseFloat(item.unit_price) || 0),
        0
      );
      setFieldValue("amount", newTotal.toFixed(2));
    } else {
      setFieldValue("selected_items", []);
      setFieldValue(
        "amount",
        selectedPO?.invoice_status?.total_available_amount?.toFixed(2) || "0"
      );
    }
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

  // --- UI and Other Handlers ---
  const handleClose = (e) => {
    if (e.target === e.currentTarget) setOpen(false);
  };
  const poCurrency = selectedPO?.po_id?.currency || "---";
  const labelStyles = "block text-sm font-medium text-gray-700 mb-1";
  const errorMsgStyles = "text-red-500 text-xs mt-1";
  const canCreateInvoice =
    selectedPO?.invoice_status?.can_create_invoice ?? true;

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
        className="bg-green-500 text-white font-bold hover:!bg-green-400 hover:!text-white"
      >
        Add Item
      </Button>
    </div>
  );

  //   console.log("values.selected_items", values.selected_items);

  return (
    <div
      className="fixed inset-0 z-[1000] flex justify-end bg-black bg-opacity-60"
      onClick={handleClose}
    >
      <div className="w-full max-w-6xl h-full bg-white shadow-2xl flex flex-col">
        <header className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Create New Bill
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
                  1. Select Goods Received Note (GRN)
                </legend>
                <Select
                  showSearch
                  placeholder="Search and select a Goods Received Note..."
                  className="w-full"
                  value={values.pr_id || undefined}
                  onChange={handleGrSelectionChange}
                  optionFilterProp="label"
                >
                  {grData?.data.map((gr) => (
                    <Option
                      key={gr._id}
                      value={gr._id}
                      label={`GRN: ${gr.gr_no} ** (PO: ${gr.po_id?.po_no}) ** Status: ${gr?.po_id?.status} - Supplier: ${gr.supplier_id?.name}`}
                    >{`GRN: ${gr.gr_no} ** (PO: ${gr.po_id?.po_no}) ** Status: ${gr?.po_id?.status} - Supplier: ${gr.supplier_id?.name}`}</Option>
                  ))}
                </Select>
                {errors.pr_id && touched.pr_id && (
                  <p className={errorMsgStyles}>{errors.pr_id}</p>
                )}
              </fieldset>

              {selectedPO && (
                <>
                  {!canCreateInvoice && (
                    <Alert
                      message="Invoicing Closed"
                      description="No further invoices can be created for this delivery as it has been fully billed."
                      type="error"
                      showIcon
                    />
                  )}
                  {selectedPO.invoice_status.has_partial_invoices &&
                    canCreateInvoice && (
                      <Alert
                        message="Partial Invoices Exist"
                        description="Note: One or more partial invoices already exist for this delivery. You are about to create another one."
                        type="info"
                        showIcon
                      />
                    )}

                  <fieldset
                    className="p-4 border rounded-md bg-white"
                    disabled={!canCreateInvoice}
                  >
                    <div className="flex justify-between items-center">
                      <legend className="px-2 text-sm font-semibold">
                        2. Items to Bill
                      </legend>
                      <div className="flex flex-col gap-1 text-right">
                        <div className="flex items-center gap-2">
                          <label className="text-sm font-bold">
                            Create Partial Invoice
                          </label>
                          <Switch
                            className="bg-gray-500"
                            checked={values.is_partial_invoice}
                            onChange={handleTogglePartialInvoice}
                          />
                        </div>
                        <span className="text-xs text-gray-500">
                          Toggle ON to bill for specific items/quantities.
                        </span>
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
                            <th className="p-2 text-center">Qty Available</th>
                            <th className="p-2 w-32 text-right">Unit Price</th>
                            {!values.is_partial_invoice && (
                              <th className="p-2 text-right">Line Total</th>
                            )}

                            {values.is_partial_invoice && (
                              <>
                                <th className="p-2 w-32">Qty to Invoice</th>
                                <th className="p-2 text-right">Line Total</th>
                              </>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-xs">
                          {values.is_partial_invoice
                            ? values.selected_items.map((item, index) => (
                                <tr
                                  key={index}
                                  className={`${
                                    item.quantity_ordered !==
                                      item.quantity_received && "bg-red-100"
                                  }`}
                                >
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
                                  <td className="p-2">
                                    <p className="flex flex-col">
                                      <span className="font-mono">
                                        {item?.description}{" "}
                                      </span>
                                      <span className="text-[10px] font-bold !font-mono">
                                        <span className="!font-mono">
                                          Part No: {item?.pat_number}
                                        </span>
                                      </span>
                                    </p>
                                  </td>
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
                            : selectedPO.available_items.map((item) => (
                                <tr
                                  key={item.product_code}
                                  className={`${
                                    item.quantity_ordered !==
                                      item.quantity_received && "bg-red-100"
                                  }`}
                                >
                                  <td className="p-2">
                                    <p className="flex flex-col">
                                      <span className="font-mono">
                                        {item?.description}{" "}
                                      </span>
                                      <span className="text-[10px] font-bold !font-mono">
                                        <span className="!font-mono">
                                          Part No: {item?.pat_number}
                                        </span>
                                      </span>
                                    </p>
                                  </td>
                                  <td className="p-2 text-center">
                                    {item.quantity_available_for_invoicing}
                                  </td>{" "}
                                  <td className="p-2 text-right font-mono text-[10px] font-bold">
                                    {formatNumber(item.unit_price)}
                                  </td>
                                  <td className="p-2 text-right font-mono text-[10px] font-bold">
                                    {formatNumber(
                                      item.unit_price *
                                        item.quantity_available_for_invoicing
                                    )}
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

                  <fieldset
                    className="p-4 border rounded-md bg-white"
                    disabled={!canCreateInvoice}
                  >
                    <legend className="px-2 text-sm font-semibold">
                      3. Enter Invoice Details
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

                  <fieldset
                    className="p-4 border rounded-md bg-white"
                    disabled={!canCreateInvoice}
                  >
                    <legend className="px-2 text-sm font-semibold">
                      4. Financial Adjustments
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
              <div className="border-b border-b-gray-300 pb-6">
                {selectedPO && (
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
                    <span className="text-gray-600">
                      Subtotal (from items):
                    </span>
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
                    <span>Net Total ({poCurrency}):</span>
                    <span>{calculateFinalAmount(values)}</span>
                  </div>
                </div>
              </div>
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
            disabled={!selectedPO || isLoading || !canCreateInvoice}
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

// const CreateBill = ({ setOpen, refetch }) => {
//   const [selectedPO, setSelectedPO] = useState(null);
//   const [calculatedPrice, setCalculatedPrice] = useState(0);

//   console.log("selectedPO", selectedPO);

//   const { data: grData, refetch: refetchGrData } =
//     useFetchGRWithoutInvoiceQuery(
//       { limit: -1 },
//       { refetchOnFocus: true, refetchOnMountOrArgChange: true }
//     );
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
//       pr_id: "",
//       supplier_invoice_no: "",
//       supplier_invoice_date: null,
//       due_date: null,
//       amount: "0",
//       discount: "0",
//       is_partial_invoice: false,
//       selected_items: [],
//       extra_expenses: [],
//       withholdings: [],
//       withholdings_gra: [],
//       doc: [],
//     },
//     validationSchema: schema,
//     onSubmit: async (values) => {
//       const formData = new FormData();
//       values.doc.forEach((file) =>
//         formData.append("files", file.originFileObj)
//       );

//       formData.append("pr_id", values.pr_id);
//       formData.append("supplier_invoice_no", values.supplier_invoice_no);
//       formData.append(
//         "supplier_invoice_date",
//         dayjs(values.supplier_invoice_date).format("YYYY-MM-DD")
//       );
//       formData.append("due_date", dayjs(values.due_date).format("YYYY-MM-DD"));
//       formData.append("amount", values.amount.toString());
//       formData.append("discount", values.discount.toString());

//       if (values.is_partial_invoice) {
//         const items_to_bill = values.selected_items
//           .filter(
//             (item) => item.checked && parseFloat(item.quantity_to_invoice) > 0
//           )
//           .map((item) => ({
//             product_code: item.product_id,
//             quantity_to_invoice: parseFloat(item.quantity_to_invoice),
//             price: parseFloat(item.unit_price),
//           }));
//         formData.append(
//           "is_partial_invoice",
//           values.is_partial_invoice.toString()
//         );
//         formData.append("selected_items", JSON.stringify(items_to_bill));
//       }

//       formData.append(
//         "extra_expenses",
//         JSON.stringify(values.extra_expenses.filter((item) => item.description))
//       );
//       formData.append(
//         "withholdings",
//         JSON.stringify(values.withholdings.filter((item) => item.description))
//       );
//       formData.append(
//         "taxes",
//         JSON.stringify(
//           values.withholdings_gra.filter((item) => item.description)
//         )
//       );
//       await createBill(formData);
//     },
//   });

//   const { values, errors, touched, handleChange, handleSubmit, setFieldValue } =
//     formik;

//   useEffect(() => {
//     const discountedAmount =
//       parseFloat(values.amount || "0") - parseFloat(values.discount || "0");
//     setCalculatedPrice(discountedAmount);
//   }, [values.amount, values.discount]);

//   useEffect(() => {
//     if (isSuccess) {
//       Swal.fire(
//         "Success!",
//         data?.message || "Bill created successfully.",
//         "success"
//       ).then(() => {
//         setOpen(false);
//         refetch();
//         refetchGrData();
//       });
//     }
//     if (error) {
//       const errorData = error as any;
//       Swal.fire(
//         "Error",
//         errorData?.data?.error || "An error occurred.",
//         "error"
//       );
//     }
//   }, [isSuccess, error, data, setOpen, refetch]);

//   const handleGrSelectionChange = (value) => {
//     const newSelectedPO = grData?.data.find((gr) => gr._id === value);
//     setSelectedPO(newSelectedPO);
//     formik.resetForm({
//       values: {
//         ...formik.initialValues,
//         pr_id: value,
//         amount: newSelectedPO?.po_id?.total_amount_paid?.toFixed(2) || "0",
//       },
//     });
//   };

//   const handleItemChange = (index, field, value) => {
//     const updatedItems = values.selected_items.map((item, i) =>
//       i === index ? { ...item, [field]: value } : item
//     );
//     const newTotal = updatedItems
//       .filter((item) => item.checked)
//       .reduce(
//         (sum, item) =>
//           sum +
//           (parseFloat(item.quantity_to_invoice) || 0) *
//             (parseFloat(item.unit_price) || 0),
//         0
//       );
//     setFieldValue("selected_items", updatedItems);
//     setFieldValue("amount", newTotal.toFixed(2));
//   };

//   const handleTogglePartialInvoice = () => {
//     const isCurrentlyPartial = values.is_partial_invoice;
//     const newPartialState = !isCurrentlyPartial;
//     setFieldValue("is_partial_invoice", newPartialState);

//     if (newPartialState) {
//       // ==========================================================
//       //  THIS IS THE CORRECTED MERGE LOGIC
//       // ==========================================================
//       const itemsForForm =
//         selectedPO?.items.map((item) => {
//           const poItem = selectedPO.po_id.items.find(
//             (p) => p.code === item.code._id
//           );
//           const unitPrice = poItem ? poItem.paid_price : 0;
//           return {
//             product_id: item.code?._id,
//             description: item.code?.description,
//             code: item.code?.code,
//             unit_price: unitPrice,
//             quantity_received: item.quantity_received,
//             quantity_to_invoice: item.quantity_received,
//             checked: true,
//             pat_number: item.code.pat_number,
//           };
//         }) || [];

//       setFieldValue("selected_items", itemsForForm, false);
//       const newTotal = itemsForForm.reduce(
//         (sum, item) =>
//           sum +
//           (parseFloat(item.quantity_to_invoice) || 0) *
//             (parseFloat(item.unit_price) || 0),
//         0
//       );
//       setFieldValue("amount", newTotal.toFixed(2));
//     } else {
//       setFieldValue("selected_items", []);
//       setFieldValue(
//         "amount",
//         selectedPO?.po_id?.total_amount_paid?.toFixed(2) || "0"
//       );
//     }
//   };

//   const handleAdjustmentChange = (index, value, name, arrayName) => {
//     const selectedItem = witholdingsData?.data.find(
//       (item) => item.name === value
//     );
//     const baseCalcAmount =
//       parseFloat(values.amount || "0") - parseFloat(values.discount || "0");

//     if (name === "description") {
//       setFieldValue(`${arrayName}[${index}].description`, value);
//       setFieldValue(`${arrayName}[${index}].id`, selectedItem?._id || "");

//       if (
//         arrayName === "extra_expenses" &&
//         selectedItem &&
//         /vat/i.test(selectedItem.name) &&
//         selectedItem.rate >= 15
//       ) {
//         const otherExpensesTotal = values.extra_expenses
//           .filter((_, i) => i !== index)
//           .reduce((sum, item) => sum + Number(item.amount || 0), 0);
//         const baseAmountForVat = baseCalcAmount + otherExpensesTotal;
//         const vatAmount = Number(
//           ((selectedItem.rate * baseAmountForVat) / 100).toFixed(2)
//         );
//         setFieldValue(`${arrayName}[${index}].amount`, vatAmount);
//       } else {
//         const normalAmount =
//           Number(((selectedItem?.rate * baseCalcAmount) / 100).toFixed(2)) ||
//           "";
//         setFieldValue(`${arrayName}[${index}].amount`, normalAmount);
//       }
//     } else {
//       setFieldValue(`${arrayName}[${index}].${name}`, value);
//     }
//   };

//   // --- UI and Other Handlers ---
//   const handleClose = (e) => {
//     if (e.target === e.currentTarget) setOpen(false);
//   };
//   const poCurrency = selectedPO?.po_id?.currency || "---";
//   const labelStyles = "block text-sm font-medium text-gray-700 mb-1";
//   const errorMsgStyles = "text-red-500 text-xs mt-1";

//   const DynamicFieldSection = ({ name, title, flag, arrayHelpers }) => (
//     <div>
//       <label className={`${labelStyles} font-semibold`}>{title}</label>
//       {values[name].map((item, index) => (
//         <div key={index} className="flex items-center gap-2 mb-2">
//           <Input.Group compact className="flex-1">
//             <Select
//               showSearch
//               value={item.description || undefined}
//               placeholder="Select Description"
//               style={{ width: "60%" }}
//               onChange={(val) =>
//                 handleAdjustmentChange(index, val, "description", name)
//               }
//               optionFilterProp="children"
//             >
//               {witholdingsData?.data
//                 ?.filter((d) => d.flag === flag)
//                 .map((d) => (
//                   <Option key={d._id} value={d.name}>
//                     {d.name}
//                   </Option>
//                 ))}
//             </Select>
//             <Input
//               type="number"
//               style={{ width: "40%" }}
//               placeholder="Amount"
//               value={item.amount}
//               onChange={(e) =>
//                 handleAdjustmentChange(index, e.target.value, "amount", name)
//               }
//             />
//           </Input.Group>
//           <Button
//             icon={<DeleteOutlined />}
//             danger
//             onClick={() => arrayHelpers.remove(index)}
//           />
//         </div>
//       ))}
//       <Button
//         type="dashed"
//         onClick={() =>
//           arrayHelpers.push({ id: "", description: "", amount: "" })
//         }
//         icon={<PlusOutlined />}
//         className="bg-green-500 text-white font-bold hover:!bg-green-400 hover:!text-white"
//       >
//         Add Item
//       </Button>
//     </div>
//   );

//   return (
//     <div
//       className="fixed inset-0 z-[1000] flex justify-end bg-black bg-opacity-60"
//       onClick={handleClose}
//     >
//       <div className="w-full max-w-6xl h-full bg-white shadow-2xl flex flex-col">
//         <header className="flex items-center justify-between p-4 border-b">
//           <h2 className="text-xl font-semibold text-gray-800">
//             Create New Bill
//           </h2>
//           <button
//             onClick={() => setOpen(false)}
//             className="text-gray-500 hover:text-gray-800 text-2xl"
//           >
//             ×
//           </button>
//         </header>
//         <FormikProvider value={formik}>
//           <form className="flex-1 flex overflow-hidden" onSubmit={handleSubmit}>
//             <main className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-6">
//               <fieldset className="p-4 border rounded-md bg-white">
//                 <legend className="px-2 text-sm font-semibold">
//                   1. Select Goods Received Note (GRN)
//                 </legend>
//                 <Select
//                   showSearch
//                   placeholder="Search and select a Goods Received Note..."
//                   className="w-full"
//                   value={values.pr_id || undefined}
//                   onChange={handleGrSelectionChange}
//                   optionFilterProp="label"
//                 >
//                   {grData?.data.map((gr) => (
//                     <Option
//                       key={gr._id}
//                       value={gr._id}
//                       label={`GRN: ${gr.gr_no} ** (PO: ${gr.po_id?.po_no}) ** Status: ${gr?.po_id?.status} - Supplier: ${gr.supplier_id?.name}`}
//                     >{`GRN: ${gr.gr_no} ** (PO: ${gr.po_id?.po_no}) ** Status: ${gr?.po_id?.status} - Supplier: ${gr.supplier_id?.name}`}</Option>
//                   ))}
//                 </Select>
//                 {errors.pr_id && touched.pr_id && (
//                   <p className={errorMsgStyles}>{errors.pr_id}</p>
//                 )}
//               </fieldset>

//               {selectedPO && (
//                 <>
//                   <fieldset className="p-4 border rounded-md bg-white">
//                     <div className="flex justify-between items-center">
//                       <legend className="px-2 text-sm font-semibold">
//                         2. Items to Bill
//                       </legend>
//                       {/* <div className="flex items-center gap-2">
//                         <label className="text-sm font-bold">
//                           Create Partial Invoice
//                         </label>
//                         <Switch
//                           className="bg-gray-500"
//                           checked={values.is_partial_invoice}
//                           onChange={handleTogglePartialInvoice}
//                         />
//                       </div> */}
//                       <div className="flex flex-col gap-1">
//                         <div className="flex items-center gap-2">
//                           <label className="text-sm font-bold">
//                             Create Partial Invoice
//                           </label>
//                           <Switch
//                             className="bg-gray-500"
//                             checked={values.is_partial_invoice}
//                             onChange={handleTogglePartialInvoice}
//                           />
//                         </div>
//                         <span className="text-xs text-gray-500">
//                           Toggle ON to create a partial invoice. Leave OFF to
//                           invoice the full amount.
//                         </span>
//                       </div>
//                     </div>
//                     <div className="border rounded-lg overflow-hidden mt-4">
//                       <table className="min-w-full text-sm">
//                         <thead className="bg-gray-100">
//                           <tr className="text-left text-gray-600">
//                             {values.is_partial_invoice && (
//                               <th className="p-2 w-10">Bill</th>
//                             )}
//                             <th className="p-2">Description</th>
//                             <th className="p-2 text-center">Qty Received</th>
//                             {/* <th className="p-2 text-center">Qty Rem.</th> */}
//                             {values.is_partial_invoice && (
//                               <>
//                                 <th className="p-2 w-32 text-right">
//                                   Unit Price
//                                 </th>
//                                 <th className="p-2 w-32">Qty to Invoice</th>
//                                 <th className="p-2 text-right">Line Total</th>
//                               </>
//                             )}
//                           </tr>
//                         </thead>
//                         <tbody className="divide-y divide-gray-100 text-xs">
//                           {values.is_partial_invoice
//                             ? values.selected_items.map((item, index) => (
//                                 <tr key={index}>
//                                   <td className="p-2 text-center">
//                                     <Checkbox
//                                       checked={item.checked}
//                                       onChange={(e) =>
//                                         handleItemChange(
//                                           index,
//                                           "checked",
//                                           e.target.checked
//                                         )
//                                       }
//                                     />
//                                   </td>
//                                   <td className="p-2">
//                                     <p className="flex flex-col">
//                                       <span>{item?.description} </span>
//                                       <span className="text-[10px] font-bold !font-mono">
//                                         <span className="!font-mono">
//                                           Code: {item?.code}{" "}
//                                         </span>
//                                         <span className="!font-mono">
//                                           Part No: {item?.pat_number}
//                                         </span>
//                                       </span>
//                                     </p>
//                                   </td>
//                                   <td className="p-2 text-center">
//                                     {item.quantity_received}
//                                   </td>

//                                   <td className="p-2 text-right">
//                                     {formatNumber(item.unit_price)}
//                                   </td>
//                                   <td className="p-2">
//                                     <InputNumber
//                                       min={0}
//                                       max={item.quantity_received}
//                                       value={item.quantity_to_invoice}
//                                       onChange={(val) =>
//                                         handleItemChange(
//                                           index,
//                                           "quantity_to_invoice",
//                                           val
//                                         )
//                                       }
//                                       className="w-full"
//                                       disabled={!item.checked}
//                                     />
//                                   </td>
//                                   <td className="p-2 text-right font-semibold">
//                                     {formatNumber(
//                                       (item.quantity_to_invoice || 0) *
//                                         (item.unit_price || 0)
//                                     )}
//                                   </td>
//                                 </tr>
//                               ))
//                             : selectedPO.items.map((item) => (
//                                 <tr key={item._id}>
//                                   <td className="p-2">
//                                     <p className="flex flex-col">
//                                       <span>{item?.code?.description} </span>
//                                       <span className="text-[10px] font-bold !font-mono">
//                                         <span className="!font-mono">
//                                           Code: {item?.code?.code}{" "}
//                                         </span>
//                                         <span className="!font-mono">
//                                           Part No: {item?.code?.pat_number}
//                                         </span>
//                                       </span>
//                                     </p>
//                                   </td>
//                                   <td className="p-2 text-center">
//                                     {item.quantity_received}
//                                   </td>
//                                   {/* <td className="p-2 text-center">
//                                     {item.remaining_quantity}
//                                   </td> */}
//                                 </tr>
//                               ))}
//                         </tbody>
//                       </table>
//                     </div>
//                     {errors.selected_items && (
//                       <p className={errorMsgStyles}>
//                         {errors.selected_items as string}
//                       </p>
//                     )}
//                   </fieldset>

//                   <fieldset className="p-4 border rounded-md bg-white">
//                     <legend className="px-2 text-sm font-semibold">
//                       3. Enter Invoice Details
//                     </legend>
//                     <div className="grid grid-cols-2 gap-4">
//                       <div>
//                         <label
//                           htmlFor="supplier_invoice_no"
//                           className={labelStyles}
//                         >
//                           Supplier Invoice #
//                         </label>
//                         <Input
//                           id="supplier_invoice_no"
//                           name="supplier_invoice_no"
//                           value={values.supplier_invoice_no}
//                           onChange={handleChange}
//                         />
//                         {errors.supplier_invoice_no &&
//                           touched.supplier_invoice_no && (
//                             <p className={errorMsgStyles}>
//                               {errors.supplier_invoice_no}
//                             </p>
//                           )}
//                       </div>
//                       <div>
//                         <label
//                           htmlFor="supplier_invoice_date"
//                           className={labelStyles}
//                         >
//                           Invoice Date
//                         </label>
//                         <DatePicker
//                           id="supplier_invoice_date"
//                           className="w-full"
//                           value={
//                             values.supplier_invoice_date
//                               ? dayjs(values.supplier_invoice_date)
//                               : null
//                           }
//                           onChange={(date) =>
//                             setFieldValue("supplier_invoice_date", date)
//                           }
//                         />
//                         {errors.supplier_invoice_date &&
//                           touched.supplier_invoice_date && (
//                             <p className={errorMsgStyles}>
//                               {errors.supplier_invoice_date as string}
//                             </p>
//                           )}
//                       </div>
//                       <div>
//                         <label htmlFor="due_date" className={labelStyles}>
//                           Payment Due Date
//                         </label>
//                         <DatePicker
//                           id="due_date"
//                           className="w-full"
//                           value={
//                             values.due_date ? dayjs(values.due_date) : null
//                           }
//                           onChange={(date) => setFieldValue("due_date", date)}
//                         />
//                         {errors.due_date && touched.due_date && (
//                           <p className={errorMsgStyles}>
//                             {errors.due_date as string}
//                           </p>
//                         )}
//                       </div>
//                       <div>
//                         <label htmlFor="doc" className={labelStyles}>
//                           Upload Invoice Document(s)
//                         </label>
//                         <Upload
//                           multiple
//                           beforeUpload={() => false}
//                           fileList={values.doc}
//                           onChange={(info) =>
//                             setFieldValue("doc", info.fileList)
//                           }
//                         >
//                           <Button icon={<UploadOutlined />}>
//                             Click to Upload
//                           </Button>
//                         </Upload>
//                         {errors.doc && touched.doc && (
//                           <p className={errorMsgStyles}>
//                             {errors.doc as string}
//                           </p>
//                         )}
//                       </div>
//                     </div>
//                   </fieldset>

//                   <fieldset className="p-4 border rounded-md bg-white">
//                     <legend className="px-2 text-sm font-semibold">
//                       4. Financial Adjustments
//                     </legend>
//                     <div className="space-y-4">
//                       <FieldArray
//                         name="extra_expenses"
//                         render={(arrayHelpers) => (
//                           <DynamicFieldSection
//                             name="extra_expenses"
//                             title="Extra Costs"
//                             flag="Extra"
//                             arrayHelpers={arrayHelpers}
//                           />
//                         )}
//                       />
//                       <FieldArray
//                         name="withholdings_gra"
//                         render={(arrayHelpers) => (
//                           <DynamicFieldSection
//                             name="withholdings_gra"
//                             title="GRA Tax Withholdings"
//                             flag="GRA"
//                             arrayHelpers={arrayHelpers}
//                           />
//                         )}
//                       />
//                       <FieldArray
//                         name="withholdings"
//                         render={(arrayHelpers) => (
//                           <DynamicFieldSection
//                             name="withholdings"
//                             title="Internal Withholdings"
//                             flag="Internal"
//                             arrayHelpers={arrayHelpers}
//                           />
//                         )}
//                       />
//                     </div>
//                   </fieldset>
//                 </>
//               )}
//             </main>
//             <aside className="w-1/3 border-l bg-white p-6 overflow-y-auto">
//               <div className="border-b border-b-gray-300 pb-6">
//                 {selectedPO && (
//                   <Descriptions
//                     title="Supplier Information"
//                     bordered
//                     column={1}
//                     size="small"
//                     labelStyle={{ fontWeight: 600 }}
//                   >
//                     <Descriptions.Item label="Name">
//                       {selectedPO.supplier_id?.name || "-"}
//                     </Descriptions.Item>
//                     <Descriptions.Item label="Email">
//                       {selectedPO.supplier_id?.contact_email || "-"}
//                     </Descriptions.Item>
//                     <Descriptions.Item label="Phone">
//                       {selectedPO.supplier_id?.contact_number || "-"}
//                     </Descriptions.Item>
//                     <Descriptions.Item label="Address">
//                       {selectedPO.supplier_id?.address || "-"}
//                     </Descriptions.Item>
//                   </Descriptions>
//                 )}
//               </div>

//               <div className="sticky mt-5 top-6">
//                 <h3 className="text-lg font-bold border-b pb-2 mb-4">
//                   Financial Summary
//                 </h3>
//                 <div className="space-y-2 text-sm">
//                   <div className="flex justify-between items-center">
//                     <span className="text-gray-600">
//                       Subtotal (from items):
//                     </span>
//                     <Input
//                       disabled
//                       value={formatNumber(values.amount)}
//                       className="text-right font-semibold"
//                       style={{ width: "50%" }}
//                     />
//                   </div>
//                   <div className="flex justify-between items-center">
//                     <span className="text-gray-600">Discount:</span>
//                     <Input
//                       type="number"
//                       name="discount"
//                       value={values.discount}
//                       onChange={handleChange}
//                       className="text-right"
//                       style={{ width: "50%" }}
//                     />
//                   </div>
//                   <hr className="my-3" />
//                   {values.extra_expenses.length > 0 && (
//                     <div className="text-gray-600 font-semibold">
//                       Extra Costs:
//                     </div>
//                   )}
//                   {values.extra_expenses.map((exp, i) => (
//                     <div key={i} className="flex justify-between pl-4">
//                       {exp.description || "Item"}:{" "}
//                       <span>{formatNumber(exp.amount)}</span>
//                     </div>
//                   ))}
//                   {(values.withholdings_gra.length > 0 ||
//                     values.withholdings.length > 0) && (
//                     <div className="text-gray-600 font-semibold mt-2">
//                       Deductions:
//                     </div>
//                   )}
//                   {values.withholdings_gra.map((wh, i) => (
//                     <div key={i} className="flex justify-between pl-4">
//                       {wh.description || "Item"}:{" "}
//                       <span className="text-red-600">
//                         ({formatNumber(wh.amount)})
//                       </span>
//                     </div>
//                   ))}
//                   {values.withholdings.map((wh, i) => (
//                     <div key={i} className="flex justify-between pl-4">
//                       {wh.description || "Item"}:{" "}
//                       <span className="text-red-600">
//                         ({formatNumber(wh.amount)})
//                       </span>
//                     </div>
//                   ))}
//                   <hr className="my-3 border-t-2 border-gray-300" />
//                   <div className="flex justify-between text-base font-bold">
//                     <span>Net Total ({poCurrency}):</span>
//                     <span>{calculateFinalAmount(values)}</span>
//                   </div>
//                 </div>
//               </div>
//             </aside>
//           </form>
//         </FormikProvider>
//         <footer className="p-4 bg-gray-100 border-t flex justify-end items-center">
//           <Button onClick={() => setOpen(false)} className="mr-3">
//             Cancel
//           </Button>
//           <Button
//             type="primary"
//             onClick={() => handleSubmit()}
//             loading={isLoading}
//             disabled={!selectedPO || isLoading}

//           >
//             Submit Bill
//           </Button>
//         </footer>
//       </div>
//     </div>
//   );
// };

// export default CreateBill;
