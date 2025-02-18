import {
  formatDate,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";

const PoDetails = ({ order, setOpen, refetch }: any) => {
  console.log("PO", order);
  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[80%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
            PO Details
          </h1>

          <div className="text-black">
            <h1 className="font-bold">General Details</h1>
            <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
              {/* Left Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">PO NO:</span>{" "}
                  <span className="">{order?.po_no}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Date:</span>{" "}
                  <span className="">{formatDate(new Date())}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black bg-amber-100">
                    Status:
                  </span>{" "}
                  <span className="bg-amber-100">{order?.status || "-"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black bg-amber-100">
                    Total Cost:
                  </span>{" "}
                  <span className="bg-amber-100 font-bold">
                    ${formatNumber(order?.total_amount)}
                  </span>
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Purchased By:
                  </span>{" "}
                  <span className="">
                    {order?.created_by?.firstname +
                      " " +
                      order?.created_by?.lastname || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Currency:</span>{" "}
                  <span className="">{order?.currency || "-"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Due Date:</span>{" "}
                  <span className="">{formatDate2(order?.due_date)}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Supplier:</span>{" "}
                  <span className="">{order?.supplier_id?.name || "-"}</span>
                </p>
              </div>
            </section>

            <br />

            {/* Items Table */}
            <h1 className="font-bold">Line item(s)</h1>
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
                      Qty
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-right">
                      Unit Price
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-right">
                      Total Price
                    </th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {order?.items?.map((item, index) => (
                    <tr key={index}>
                      <td className="border border-gray-300 px-4 py-2">
                        {item?.code?.code}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {item?.code?.pat_number}
                      </td>
                      <td
                        className="border border-gray-300 px-4 py-2 truncate-25"
                        title={item?.code?.description}
                      >
                        {item?.code?.description}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {item?.code?.unit_of_measure}
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-right">
                        {item?.quantity}
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-right">
                        {item?.paid_price?.toFixed(2)}
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-right">
                        {item?.paid_total?.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <br />
            <p className="text-sm bg-amber-50 flex justify-between mb-2">
              <span className="font-bold text-black">Sub Total:</span>{" "}
              <span className="">{formatNumber(order?.total_amount)}</span>{" "}
            </p>

            {order?.extra_expenses?.map((expense, i) => (
              <p
                className="text-sm bg-amber-50 flex justify-between mb-2"
                key={i}
              >
                <span className="font-bold text-black">
                  {expense?.description}:
                </span>{" "}
                <span className="">
                  {expense.type === "Withholdings"
                    ? `(${formatNumber(expense?.amount)})`
                    : expense.type == "Tax"
                    ? `(${formatNumber(expense?.amount)})`
                    : "" + formatNumber(expense?.amount)}
                </span>{" "}
              </p>
            ))}

            <hr className="border-1 border-gray-800 my-4" />

            <span className="flex text-base justify-between">
              <span className="font-extrabold">Net Total: </span>{" "}
              <span className="font-bold">
                ${formatNumber(order?.gross_amount)}
              </span>
            </span>
            <hr className="border-1 border-gray-800 my-4" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoDetails;
