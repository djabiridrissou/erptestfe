import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import {
  Button,
  DatePicker,
  Input,
  Select,
  Upload,
  Descriptions,
  Alert,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

import { usePayBillMutation } from "../../redux/features/finance/accounts_payable";
import { useFetchAllBankAccountsAndAssociatedCashbookQuery } from "../../redux/features/finance/banks";
import { formatNumber } from "../../utils/helperFunction";

const { Option } = Select;
const { TextArea } = Input;

const schema = Yup.object().shape({
  payment_date: Yup.date().required("Payment date is required").nullable(),
  payment_method: Yup.string().required("Payment method is required."),
  debit_account: Yup.string().required("Debit account is required."),
  doc: Yup.array().min(0),
});

const PayNow = ({ invoice, setOpen, refetch }) => {
  const { data: bankAccountsData } =
    useFetchAllBankAccountsAndAssociatedCashbookQuery({
      limit: -1,
      page: 1,
      searchTerm: "",
      sortField: "createdAt",
      sortOrder: "desc",
    });
  const [makePayment, { data, isSuccess, isLoading, error }] =
    usePayBillMutation();

  const handleClose = (e) => {
    if (e.target === e.currentTarget) setOpen(false);
  };

  const ivCurrency = invoice?.po_id?.currency || "---";

  const formik = useFormik({
    initialValues: {
      payment_method: "",
      payment_date: null,
      debit_account: "",
      reference_number: "",
      doc: [],
      notes: "",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const proceedWithPayment = async () => {
        const formData = new FormData();
        values.doc.forEach((file) =>
          formData.append("files", file.originFileObj)
        );
        formData.append("payment_method", values.payment_method);
        formData.append(
          "payment_date",
          dayjs(values.payment_date).format("YYYY-MM-DD")
        );
        formData.append("debit_account", values.debit_account);
        formData.append("reference_number", values.reference_number);
        formData.append("notes", values.notes);
        formData.append("invoice_id", invoice._id);
        await makePayment(formData);
      };

      const selectedAccount = bankAccountsData?.data?.find(
        (acc) => acc._id === values.debit_account
      );
      if (selectedAccount && selectedAccount.currency !== ivCurrency) {
        Swal.fire({
          title: "Currency Mismatch",
          text: `The invoice currency (${ivCurrency}) does not match the bank account currency (${selectedAccount.currency}). The equivalent amount will be recorded. Do you want to proceed?`,
          icon: "warning",
          showCancelButton: true,
          cancelButtonColor: "#6b6a66",
          confirmButtonText: "Proceed Anyway",
          cancelButtonText: "Cancel",
          confirmButtonColor: "#1F69B3",
          showConfirmButton: true,
        }).then((result) => {
          if (result.isConfirmed) proceedWithPayment();
        });
      } else {
        proceedWithPayment();
      }
    },
  });

  useEffect(() => {
    if (isSuccess) {
      Swal.fire({
        title: data?.message || "Payment recorded successfully.",
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then(() => {
        setOpen(false);
        refetch();
        window.location.reload();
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
  }, [isSuccess, error, data, setOpen, refetch]);

  const {
    values,
    errors,
    touched,
    setValues,
    handleChange,
    handleSubmit,
    setFieldValue,
  } = formik;

  const selectedBankAccount = bankAccountsData?.data?.find(
    (acc) => acc._id === values.debit_account
  );
  const currencyMismatchWarning =
    selectedBankAccount && selectedBankAccount.currency !== ivCurrency
      ? `Invoice currency (${ivCurrency}) differs from account currency (${selectedBankAccount.currency}).`
      : null;

  const labelStyles = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <div
      className="fixed inset-0 z-[1001] flex items-center justify-center bg-black bg-opacity-60"
      onClick={handleClose}
    >
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-2xl flex flex-col transform transition-all">
        <header className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Record Payment
          </h2>
          <button
            onClick={() => setOpen(false)}
            className="text-gray-500 hover:text-gray-800 text-2xl"
          >
            ×
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <main className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            <Descriptions
              bordered
              column={1}
              size="small"
              title="Payment Summary"
            >
              <Descriptions.Item label="Supplier Invoice #">
                {invoice.supplier_invoice_no}
              </Descriptions.Item>
              <Descriptions.Item label="Payment Amount">
                <span className="font-bold text-lg">{`${ivCurrency} ${formatNumber(
                  invoice.gross_amount
                )}`}</span>
              </Descriptions.Item>
            </Descriptions>

            <fieldset className="p-4 border rounded-md">
              <legend className="px-2 text-sm font-semibold">
                Payment Details
              </legend>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="payment_date" className={labelStyles}>
                    Payment Date
                  </label>
                  <DatePicker
                    id="payment_date"
                    className="w-full"
                    value={
                      values.payment_date ? dayjs(values.payment_date) : null
                    }
                    onChange={(date) => setFieldValue("payment_date", date)}
                  />
                  {errors.payment_date && touched.payment_date && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.payment_date as string}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="payment_method" className={labelStyles}>
                    Payment Method
                  </label>
                  <Select
                    id="payment_method"
                    placeholder="Select a method"
                    className="w-full"
                    value={values.payment_method || undefined}
                    onChange={(value) => setFieldValue("payment_method", value)}
                  >
                    <Option value="Bank Transfer">Bank Transfer</Option>
                    <Option value="Cheque">Cheque</Option>
                    {/* <Option value="Cash">Cash</Option> */}
                  </Select>
                  {errors.payment_method && touched.payment_method && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.payment_method}
                    </p>
                  )}
                </div>
                <div className="col-span-2">
                  <label htmlFor="debit_account" className={labelStyles}>
                    Debit From Account
                  </label>
                  <Select
                    id="debit_account"
                    showSearch
                    placeholder="Select a bank or cash account"
                    className="w-full"
                    value={values.debit_account || undefined}
                    onChange={(value) => setFieldValue("debit_account", value)}
                    optionFilterProp="label"
                  >
                    {bankAccountsData?.data?.map((acc) => (
                      <Option
                        key={acc._id}
                        value={acc._id}
                        label={`${acc.account_name} (${acc.currency})`}
                      >
                        {acc.account_name} ({acc.currency})
                      </Option>
                    ))}
                  </Select>
                  {errors.debit_account && touched.debit_account && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.debit_account}
                    </p>
                  )}
                  {currencyMismatchWarning && (
                    <Alert
                      message={currencyMismatchWarning}
                      type="warning"
                      showIcon
                      className="mt-2 text-xs"
                    />
                  )}
                </div>
                <div className="col-span-2">
                  <label htmlFor="reference_number" className={labelStyles}>
                    Reference # (Optional)
                  </label>
                  <Input
                    id="reference_number"
                    name="reference_number"
                    value={values.reference_number}
                    onChange={handleChange}
                    placeholder="e.g., Cheque No, Transaction ID"
                  />
                </div>
              </div>
            </fieldset>

            <fieldset className="p-4 border rounded-md">
              <legend className="px-2 text-sm font-semibold">
                Supporting Documents & Notes
              </legend>
              <div className="space-y-4">
                <div>
                  <label htmlFor="doc" className={labelStyles}>
                    Upload Proof of Payment (Optional)
                  </label>
                  <Upload
                    multiple
                    beforeUpload={() => false}
                    fileList={values.doc}
                    onChange={(info) => setFieldValue("doc", info.fileList)}
                  >
                    <Button icon={<UploadOutlined />}>Click to Upload</Button>
                  </Upload>
                </div>
                <div>
                  <label htmlFor="notes" className={labelStyles}>
                    Notes (Optional)
                  </label>
                  <TextArea
                    id="notes"
                    name="notes"
                    value={values.notes}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Add any relevant notes..."
                  />
                </div>
              </div>
            </fieldset>
          </main>

          <footer className="p-4 bg-gray-50 border-t flex justify-end items-center">
            <Button onClick={() => setOpen(false)} className="mr-3">
              Cancel
            </Button>
            <Button
              type="primary"
              onClick={() => handleSubmit()}
              loading={isLoading}
              className="!bg-blue-600 hover:!bg-blue-500"
              >
              Confirm Payment
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
};

export default PayNow;
