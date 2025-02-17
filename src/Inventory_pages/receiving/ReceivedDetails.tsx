import { formatDate, formatDate4 } from "../../utils/helperFunction";

const ReceivedDetails = ({ gr, setOpen, refetch }: any) => {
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
            GR Details
          </h1>

          <div className="text-black">
            <h1 className="font-bold">General Details</h1>
            <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
              {/* Left Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">GR NO:</span>{" "}
                  <span className="">{gr?.gr_no}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">PO NO REF:</span>{" "}
                  <span className="">{gr?.po_id?.po_no}</span>
                </p>

                <p className="text-sm">
                  <span className="font-semibold text-black bg-amber-100">
                    Status:
                  </span>{" "}
                  <span className="bg-amber-100">
                    {gr?.po_id?.status || "-"}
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
                    {gr?.created_by?.firstname +
                      " " +
                      gr?.created_by?.lastname || "-"}
                  </span>
                </p>

                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Received Date:
                  </span>{" "}
                  <span className="">{formatDate4(gr?.createdAt)}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Supplier:</span>{" "}
                  <span className="">{gr?.supplier_id?.name || "-"}</span>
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
                      UOM
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-left">
                      Received Location
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-right">
                      Qty Received
                    </th>{" "}
                    <th className="border border-gray-300 px-4 py-2 text-right">
                      Qty Remaining
                    </th>
                    <th className="border border-gray-300 px-4 py-2 text-right">
                      Received By
                    </th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {gr?.items?.map((item, index) => (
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
                      <td
                        className="border border-gray-300 px-4 py-2 truncate-25"
                        title={item?.code?.stock_location}
                      >
                        {item?.code?.stock_location}
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-right">
                        {item?.quantity_received}
                      </td>{" "}
                      <td className="border border-gray-300 px-4 py-2 text-right">
                        {item?.remaining_quantity}
                      </td>{" "}
                      <td className="border border-gray-300 px-4 py-2 text-right">
                        {item?.received_by &&
                          item?.received_by?.firstname +
                            " " +
                            item?.received_by?.lastname}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceivedDetails;
