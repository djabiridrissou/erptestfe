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
      <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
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

            <h1 className="font-bold">Line item</h1>
            {order?.items &&
              order?.items?.map((item, i) => (
                <section
                  className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
                  key={i}
                >
                  {/* Left Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Item Name:
                      </span>{" "}
                      <span className="">{item?.code?.description}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Category:
                      </span>{" "}
                      <span className="">{item?.code?.category}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Item Code:
                      </span>{" "}
                      <span className="">{item?.code?.code}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Part Number:
                      </span>{" "}
                      <span className="">{item?.code?.pat_number}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Unit of Measure:
                      </span>{" "}
                      <span className="">{item?.code?.unit_of_measure}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Specifications:
                      </span>{" "}
                      <span className="">{item?.code?.specifications}</span>
                    </p>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Quantity Purchased:
                      </span>{" "}
                      <span className="">{item?.quantity}</span>{" "}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Unit Price:
                      </span>{" "}
                      <span className="">
                        ${formatNumber(item?.paid_price)}
                      </span>{" "}
                    </p>

                    <p
                      className="text-sm bg-amber-50 flex justify-between"
                      key={i}
                    >
                      <span className="font-bold text-black">Sub Total:</span>{" "}
                      <span className="">{formatNumber(item?.paid_total)}</span>{" "}
                    </p>

                    {order?.extra_expenses?.map((expense, i) => (
                      <p
                        className="text-sm bg-amber-50 flex justify-between"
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
                </section>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoDetails;
