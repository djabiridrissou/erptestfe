import html2pdf from "html2pdf.js";
import { formatDate2, formatNumber } from "../../utils/helperFunction";
import { styles } from "../../styles";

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
  const exCurrency = data?.currency || "";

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
            <p className="font-extrabold">Currency: {exCurrency}</p>
            <p className="font-bold">
              Amount Paid: {formatNumber(data?.gross_amount)}
            </p>
          </div>
        </div>

        {/* Line item Details */}

        <div
          className="mb-6 text-sm"
          hidden={data?.req_id?.compensationDetails?.employee}
        >
          <h3 className="text-base font-bold text-black">
            Line item(s) {data?.req_id?.type && `(${data?.req_id?.type})`}
          </h3>
        </div>

        {data?.req_id?.type === "Fuel" && data?.req_id?.fuelDetails && (
          <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
            {/* Left Column */}
            <div className="space-y-4">
              <p className="text-sm">
                <span className="font-semibold text-black bg-amber-50">
                  Cost Code Item:
                </span>{" "}
                <span className="bg-amber-50 font-extrabold">
                  {data?.req_id?.fuelDetails?.cc_id?.code +
                    ". " +
                    data?.req_id?.fuelDetails?.cc_id?.description}
                </span>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-black bg-amber-50">
                  Amount:
                </span>{" "}
                <span className="bg-amber-50 font-extrabold">
                  {formatNumber(data?.req_id?.fuelDetails?.amount) || "0.00"}
                </span>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-black">
                  Usage Duration:
                </span>{" "}
                <span className="">
                  {data?.req_id?.fuelDetails?.expected_hours + " hrs"}
                </span>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-black bg-amber-50">
                  Equipments to be Allocated:
                </span>{" "}
                <span className="bg-amber-50">
                  {data?.req_id?.fuelDetails?.equipments}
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
                  {formatDate2(data?.req_id?.fuelDetails?.from)}
                </span>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-black">
                  End Date of Fuel Usage:
                </span>{" "}
                <span className="">
                  {formatDate2(data?.req_id?.fuelDetails?.to)}
                </span>
              </p>
            </div>
          </section>
        )}

        {data?.req_id?.type === "Travel" && data?.req_id?.travelDetails && (
          <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
            {/* Left Column */}
            <div className="space-y-4">
              <p className="text-sm">
                <span className="font-semibold text-black bg-amber-50">
                  Cost Code Item:
                </span>{" "}
                <span className="bg-amber-50 font-extrabold">
                  {data?.req_id?.travelDetails?.cc_id?.code +
                    ". " +
                    data?.req_id?.travelDetails?.cc_id?.description}
                </span>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-black bg-amber-50">
                  Amount:
                </span>{" "}
                <span className="bg-amber-50 font-extrabold">
                  {formatNumber(data?.req_id?.travelDetails?.amount) || "0.00"}
                </span>
              </p>

              <p className="text-sm">
                <span className="font-semibold text-black bg-amber-50">
                  Justification
                </span>{" "}
                <span className="bg-amber">
                  {data?.req_id?.travelDetails?.justification}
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
                  {listEmployees(data?.req_id?.travelDetails?.individuals)}
                </span>
              </p>
            </div>
          </section>
        )}

        {data?.req_id?.type === "Petty Cash" &&
          data?.req_id?.pettyCashDetails &&
          data?.req_id?.pettyCashDetails?.map((item, i) => (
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
                  <span className="bg-amber-50 font-extrabold">
                    {formatNumber(item?.amount)}
                  </span>
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4"></div>
            </section>
          ))}

        {data?.req_id?.type === "Job Card" &&
          data?.req_id?.jobCardDetails &&
          data?.req_id?.jobCardDetails?.map((item, i) => (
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
                    Equipment Name:
                  </span>{" "}
                  <span className="">{item?.equipment_name}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Equipment No.:
                  </span>{" "}
                  <span className="">{item?.equipment_no}</span>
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
                  <span className="bg-amber-50">
                    {formatNumber(item?.amount)}
                  </span>
                </p>
              </div>
            </section>
          ))}

        {data?.req_id?.type === "Compensation" &&
          data?.req_id?.compensationDetails && (
            <section
              className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
              hidden={data?.req_id?.compensationDetails?.employee}
            >
              {/* Left Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black bg-amber-50">
                    Cost Code Item:
                  </span>{" "}
                  <span className="bg-amber-50 font-extrabold">
                    {data?.req_id?.compensationDetails?.cc_id?.code +
                      ". " +
                      data?.req_id?.compensationDetails?.cc_id?.description}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black bg-amber-50">
                    Compensation Type
                  </span>{" "}
                  <span className="bg-amber-50">
                    {data?.req_id?.compensationDetails?.type}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black bg-amber-50">
                    Amount:
                  </span>{" "}
                  <span className="bg-amber-50 font-extrabold">
                    {formatNumber(data?.req_id?.compensationDetails?.amount) ||
                      "0.00"}
                  </span>
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <p
                  className="text-sm"
                  hidden={!data?.req_id?.compensationDetails?.consultant?.name}
                >
                  <span className="font-semibold text-black bg-amber-50">
                    Recipient:
                  </span>{" "}
                  <span className="bg-amber-50">
                    {data?.req_id?.compensationDetails?.consultant?.name}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Description</span>{" "}
                  <span className="bg-amber">
                    {data?.req_id?.compensationDetails?.description}
                  </span>
                </p>
              </div>
            </section>
          )}

        {data?.req_id?.type === "Compensation" &&
          data?.req_id?.compensationDetails?.employee && (
            <>
              {/* Purchase Order Details */}
              <div className="text-left text-sm space-y-2">
                <h2 className="text-lg font-bold text-black">
                  Account Details
                </h2>
                <p>
                  <span className="font-bold">Bank Name: </span>
                  {data?.req_id?.compensationDetails?.employee?.bank_id?.name}
                </p>
                <p>
                  <span className="font-bold">Account Name: </span>
                  {data?.req_id?.compensationDetails?.employee
                    ?.bank_account_name ||
                    `${data?.req_id?.compensationDetails?.employee?.firstname} ${data?.req_id?.compensationDetails?.employee?.lastname}`}
                </p>
                <p>
                  <span className="font-bold">Account Number: </span>
                  {
                    data?.req_id?.compensationDetails?.employee
                      ?.bank_account_number
                  }
                </p>
                <p>
                  <span className="font-bold">Branch: </span>
                  {
                    data?.req_id?.compensationDetails?.employee?.bank_branch_id
                      ?.name
                  }
                </p>
              </div>
              <br />
              {/* Items Table */}
              <div className="overflow-x-auto">
                <table className="table-auto w-full border-collapse border border-gray-300">
                  <thead className="bg-gray-200 text-black text-xs">
                    <tr>
                      <th className="border border-gray-300 px-4 py-2 text-left">
                        CC
                      </th>
                      <th
                        className={`${styles.wide_tb_th} border border-gray-300 text-left`}
                      >
                        Description
                      </th>
                      <th className="border border-gray-300 px-4 py-2 text-left">
                        Unit/Hrs
                      </th>
                      <th className="border border-gray-300 px-4 py-2 text-right">
                        Rate/Salary
                      </th>

                      <th className="border border-gray-300 px-4 py-2 text-right">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="text-xs">
                    {data?.req_id?.compensationDetails &&
                    typeof data.req_id.compensationDetails === "object" ? (
                      <tr>
                        <td className="border border-gray-300 px-4 py-2 font-bold">
                          {`(${data.req_id.compensationDetails?.cc_id?.code}) ${data.req_id.compensationDetails?.cc_id?.description}`}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {data.req_id.compensationDetails?.description}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {data.req_id.compensationDetails?.numberOfWorkedHours}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-right">
                          {formatNumber(
                            data.req_id.compensationDetails?.employee
                              ?.hourly_rate ||
                              data.req_id.compensationDetails?.employee
                                ?.basic_salary
                          )}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-right">
                          {formatNumber(
                            data.req_id.compensationDetails?.amount
                          )}
                        </td>
                      </tr>
                    ) : (
                      <tr>
                        <td
                          colSpan={5}
                          className="border border-gray-300 px-4 py-2 text-center"
                        >
                          No compensation details available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

        {data?.req_id?.type === "Other" &&
          data?.req_id?.otherDetails &&
          data?.req_id?.otherDetails?.map((item, i) => (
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
                <p className="text-sm">
                  <span className="font-semibold text-black">Description:</span>{" "}
                  <span className="">{item?.description}</span>
                </p>
              </div>
            </section>
          ))}

        {/* Total Amount */}
        <div className="flex justify-end">
          <div className="mt-6 space-y-3 w-[30%]">
            <p className="text-sm text-black font-semibold flex justify-between">
              Sub Total:
              <span className="font-semibold text-right">
                {formatNumber(data?.amount) || "0.00"}
              </span>
            </p>
            {data?.extra_expenses?.map((expense, i) => (
              <p
                className="text-sm text-black font-semibold flex justify-between"
                key={i}
              >
                {expense?.description}:
                <span className="font-semibold text-right">
                  {expense.type === "Withholdings"
                    ? `(${formatNumber(expense?.amount)})`
                    : expense.type == "Tax"
                    ? `(${formatNumber(expense?.amount)})`
                    : formatNumber(expense?.amount)}
                </span>
              </p>
            ))}

            <hr className="border-1 border-gray-800 my-4" />
            <p className="text-sm text-black font-bold flex justify-between">
              Net Total ({exCurrency}):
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
          {data?.updated_by ? (
            <span className="font-extrabold">
              {data?.updated_by?.firstname + " " + data?.updated_by?.lastname ||
                "-"}
            </span>
          ) : (
            <>
              <br />
              ..............................................................................
            </>
          )}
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
