import React, { useState } from "react";
import html2pdf from "html2pdf.js";
import { formatDate2, formatNumber } from "../../utils/helperFunction";
import { styles } from "../../styles";
import { DatePicker, Select } from "antd";
const { Option } = Select;
import dayjs from "dayjs";

import { useFetchSuppliersQuery } from "../../redux/features/finance/suppliers";

const GenerateExpensePO = ({ data, company }) => {
  const [extraNote, setExtraNote] = useState("");

  console.log("suplier_id", data?.supplier_id)

  // const [selectedSupplier, setSelectedSupplier] = useState<any>(null);
  const [formValues, setFormValues] = useState<{ supplier: any; dueDate: any }>(
    {
      supplier: null,
      dueDate: null,
    }
  );

  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  // Function to generate and download PDF
  const handleDownloadPDF = () => {
    const node = document.getElementById("purchase-order");
    const options = {
      margin: 10,
      filename: `order-${data?.expense_req_no}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a3", orientation: "portrait" },
    };

    html2pdf().set(options).from(node).save();
  };

  // Function to handle sending email
  const handleSendEmail = async () => {
    if (!data?.supplier_id?.contact_email) {
      alert("Supplier email not found.");
      return;
    }

    // Generate the PDF
    const node = document.getElementById("purchase-order");
    const options = {
      margin: 10,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    const pdfBlob = await html2pdf().set(options).from(node).outputPdf("blob");

    // Create a mailto link with the PDF as an attachment
    const subject = `Purchase Order - ${data?.po_no}`;
    const body = `Dear ${data?.supplier_id?.name},\n\nPlease find the attached Purchase Order.\n\nExtra Note: ${extraNote}\n\nBest regards,\n${company?.name}`;

    const mailtoLink = `mailto:${
      data.supplier_id.contact_email
    }?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    // Create a temporary link to attach the PDF
    const link = document.createElement("a");
    link.href = URL.createObjectURL(pdfBlob);
    link.download = `purchase-order-${data?.po_no}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Open the email client
    window.location.href = mailtoLink;
  };

  // Get the supplier's currency
  const supplierCurrency = data?.currency || "";

  console.log("data data data", data);

  return (
    <div className="bg-white min-h-[70vh] flex flex-col items-center p-6">
      {/* Content Wrapper */}
      <div
        id="purchase-order"
        className="bg-white p-6 font-sans max-w-5xl w-full border rounded-lg shadow-md"
      >
        {/* Header Section */}
        <div className="flex justify-between mb-8">
          {/* Company Details */}
          <div className="text-sm">
            <img src="/images/jodi-logo.png" alt="" />
            <h1 className="text-lg font-bold text-black">{company?.name}</h1>
            <p>{company?.address}</p>
            <p>Phone: {company?.phone}</p>
            <p>Email: {company?.email}</p>
          </div>

          {/* Purchase Order Details */}
          <div className="text-left text-sm">
            <h2 className="text-lg font-bold text-black">Purchase Order</h2>
            <p>PO No: {data?.expense_req_no}</p>
            <p>Date: {formatDate2(data?.createdAt)}</p>
            <p>
              Due Date:{" "}
              {formValues?.dueDate ? formatDate2(formValues?.dueDate) : ""}
            </p>
            <p className="font-extrabold">Currency: {supplierCurrency}</p>
          </div>
        </div>

        {/* Supplier Details */}
        <div className="mb-6 text-sm">
          <h3 className="text-base font-semibold text-black">Supplier</h3>
          <p>{data?.supplier_id?.name}</p>
          <p>{data?.supplier_id?.address}</p>
          <p>{data.supplier_id?.contact_number}</p>
          <p>{data.supplier_id?.contact_email}</p>
          <p>
            {data.supplier_id?.payment_terms &&
              `${data.supplier_id?.payment_terms} Pymt Terms`}
          </p>
          {/* <p className="font-extrabold">Currency: {supplierCurrency}</p> */}
        </div>

        <span
          hidden={!(data?.status === "Rejected" || data?.status === "Pending")}
          className="text-red-600 font-extrabold pb-3 block text-center text-xl"
        >
          NOT VALID
        </span>

        {/* Items Table */}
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
                <th className="border border-gray-300 px-4 py-2 text-left">
                  UOM
                </th>
                <th className="border border-gray-300 px-4 py-2 text-right">
                  Unit Price ({supplierCurrency})
                </th>
                <th className="border border-gray-300 px-4 py-2 text-right">
                  Total Price ({supplierCurrency})
                </th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {data?.otherDetails?.map((item, index) => (
                <tr key={index}>
                  <td className="border border-gray-300 px-4 py-2 font-bold">
                    {`(${item?.cc_id?.code}) ${item?.cc_id?.description}`}
                  </td>

                  <td className="border border-gray-300 px-4 py-2">
                    {item?.description}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-right">
                    {item?.quantity}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-left">
                    {item?.uom ?? "-"}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-right">
                    {formatNumber(item?.unit_price)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-right">
                    {formatNumber(item?.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total Amount */}
        <div className="flex justify-end">
          <div className="mt-6 space-y-3 w-[25%]">
            <p className="text-sm text-black font-semibold flex justify-between">
              Sub Total ({supplierCurrency}):
              <span className="font-semibold text-right">
                {formatNumber(data?.total_amount) || "0.00"}
              </span>
            </p>
            {data?.extra_expenses?.map((expense, i) => (
              <p
                className="text-sm text-black font-semibold flex justify-between"
                key={i}
              >
                {expense?.description}:
                <span className="">
                  {expense.type === "Withholdings"
                    ? `(${formatNumber(expense?.amount)})`
                    : expense.type == "Tax"
                    ? `(${formatNumber(expense?.amount)})`
                    : "" + formatNumber(expense?.amount)}
                </span>
              </p>
            ))}
            <hr className="border-1 border-gray-800 my-4" />
            <p className="text-sm text-black font-semibold flex justify-between">
              Net Total ({supplierCurrency}):
              <span className="font-extrabold text-right">
                {formatNumber(data?.total_amount) || "0.00"}
              </span>
            </p>
          </div>
        </div>

        <br />
        <h1>Authorized Name & Signature</h1>
        <p>
          {data?.validated_by ? (
            <span className="font-extrabold">
              {data?.validated_by?.firstname +
                " " +
                data?.validated_by?.lastname || "-"}
            </span>
          ) : (
            <>
              <br />
              ..............................................................................
            </>
          )}
        </p>

        <br />
        <br />
        <h1 hidden={!extraNote}>Comment:</h1>
        <p>
          <span className="text-black">{extraNote}</span>
        </p>
      </div>

      {/* Buttons */}
      <div className="mt-4 space-x-8 flex w-1/2">
        {/* Supplier Select */}
        <Select
          id="supplier_id"
          showSearch
          value={formValues.supplier ? formValues.supplier.name : undefined}
          onChange={(value, option: any) => {
            setFormValues((prev) => ({
              ...prev,
              supplier: option.item,
            }));
          }}
          className="w-full border rounded-md !border-blue-800"
          placeholder="Select Supplier"
          optionFilterProp="children"
        >
          {suppliersData?.data &&
            suppliersData?.data.map((item: any) => (
              <Option key={item._id} value={item._id} item={item}>
                {item.name}
              </Option>
            ))}
        </Select>

        {/* Due Date Picker */}
        <DatePicker
          className="w-full !border-blue-800"
          placeholder="Select Due Date"
          value={formValues.dueDate ? dayjs(formValues.dueDate) : null}
          onChange={(date) => {
            setFormValues((prev) => ({
              ...prev,
              dueDate: date ? date.toISOString() : null,
            }));
          }}
        />

        {/* <div className="">
          <label htmlFor="supplier_id" className={`${styles.label}`}>
            Supplier/Vendor <span className="text-[red]">*</span>
          </label>
          <Select
            id="supplier_id"
            showSearch
            value={selectedSupplier ? selectedSupplier.name : undefined}
            onChange={(value, option:any) => {
              setSelectedSupplier(option.item);
            }}
            className="w-full !border-blue-800"
            placeholder="Select Supplier"
            optionFilterProp="children"
          >
            {suppliersData?.data &&
              suppliersData?.data.map((item: any) => (
                <Option key={item._id} value={item._id} item={item}>
                  {item.name}
                </Option>
              ))}
          </Select>
        </div> */}
      </div>
      <br />
      <button
        onClick={handleDownloadPDF}
        className="px-4 py-2 bg-blue-600 text-white rounded shadow hover:bg-blue-700"
      >
        Download as PDF
      </button>
      {data?.supplier_id?.contact_email && (
        <button
          onClick={handleSendEmail}
          className="px-4 py-2 bg-green-600 text-white rounded shadow hover:bg-green-700 hidden"
        >
          Email PO to Supplier
        </button>
      )}

      {/* Extra Note Input */}
      {!(data?.status === "Rejected" || data?.status === "Pending") && (
        <div className="mt-4 w-full max-w-5xl">
          <textarea
            value={extraNote}
            onChange={(e) => setExtraNote(e.target.value)}
            placeholder="Add an extra note for the supplier..."
            className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
          />
        </div>
      )}
    </div>
  );
};

export default GenerateExpensePO;
