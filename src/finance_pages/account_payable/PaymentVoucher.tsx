import html2pdf from "html2pdf.js";
import { formatDate2, formatNumber } from "../../utils/helperFunction";

const PaymentVoucher = ({ data, company }) => {
  console.log("data", data);
  // Function to generate and download PDF
  const handleDownloadPDF = () => {
    const node = document.getElementById("purchase-order");
    const options = {
      margin: 10,
      filename: `payment-voucher-${data?.invoice_no}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    // Generate PDF
    html2pdf().set(options).from(node).save();
  };

  // Get the supplier's currency
  const supplierCurrency = data?.currency || "";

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
            <h2 className="text-lg font-bold text-black">Payment Voucher</h2>
            <p>Voucher No: {data?.invoice_no}</p>
            <p>Payment Date: {formatDate2(data?.payment_date)}</p>
            <p>Payment Method: {data?.payment_method}</p>
            <p>Reference No: {data?.reference_number}</p>
            <p className="font-extrabold">Currency: {supplierCurrency}</p>
            <p className="font-bold">Amount Paid: {data?.gross_amount}</p>
          </div>
        </div>

        {/* Supplier Details */}
        <div className="mb-6 text-sm">
          <h3 className="text-base font-semibold text-black">Supplier</h3>
          <p>{data?.supplier_id?.name}</p>
          <p>{data?.supplier_id?.address}</p>
          <p>{data?.supplier_id?.contact_number}</p>
          <p>{data?.supplier_id?.contact_email}</p>
          <p>
            {data?.supplier_id?.payment_terms &&
              `${data?.supplier_id?.payment_terms} Pymt Terms`}
          </p>
          <p className="font-extrabold">Currency: {supplierCurrency}</p>
        </div>

        {/* Items Table */}
        <div className="overflow-x-auto">
          <table className="table-auto w-full border-collapse border border-gray-300">
            <thead className="bg-gray-200 text-black text-xs">
              <tr>
                <th className="border border-gray-300 px-4 py-2 text-left">
                  Code
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left">
                  Part No
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left">
                  Description
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left">
                  Unit
                </th>
                <th className="border border-gray-300 px-4 py-2 text-right">
                  Qty Received
                </th>
                <th className="border border-gray-300 px-4 py-2 text-right hidden">
                  Unit Price
                </th>
                <th className="border border-gray-300 px-4 py-2 text-right hidden">
                  Total Price
                </th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {data?.pr_id?.items?.map((item, index) => (
                <tr key={index}>
                  <td className="border border-gray-300 px-4 py-2">
                    {item?.code?.code}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {item?.code?.pat_number}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {item?.code?.description}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {item?.code?.unit_of_measure}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-right">
                    {item?.quantity_received}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-right hidden">
                    {item?.paid_price?.toFixed(2)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-right hidden">
                    {item?.paid_total?.toFixed(2)}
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
              Sub Total:
              <span className="font-semibold text-right">
                {formatNumber(data?.amount) || "0.00"}
              </span>
            </p>
            {data?.extras_details?.map((expense, i) => (
              <p
                className="text-sm text-black font-semibold flex justify-between"
                key={i}
              >
                {expense?.description}:
                <span className="font-semibold text-right">
                  {expense.type === "Withholdings"
                    ? `(${formatNumber(expense?.amount)})`
                    : +formatNumber(expense?.amount)}
                </span>
              </p>
            ))}

            <hr className="border-1 border-gray-800 my-4" />
            <p className="text-sm text-black font-bold flex justify-between">
              Net Total ({supplierCurrency}):
              <span className="font-bold text-right">
                {formatNumber(data?.gross_amount) || "0.00"}
              </span>
            </p>
          </div>
        </div>

        <br />
        <h1 className="">Authorized Name & Signature</h1>
        <br />
        <p>
          ..............................................................................
        </p>
      </div>

      {/* Buttons */}
      <div className="mt-4">
        <button
          onClick={handleDownloadPDF}
          className="px-4 py-2 bg-blue-600 text-white rounded shadow hover:bg-blue-700"
        >
          Download as PDF
        </button>
      </div>
    </div>
  );
};

export default PaymentVoucher;
