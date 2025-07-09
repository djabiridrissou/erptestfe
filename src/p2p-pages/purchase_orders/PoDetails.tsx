import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
import { Alert } from "antd";
import { TiCancel } from "react-icons/ti";
import { IoMdCheckmark } from "react-icons/io";
import {
  formatDate,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";
import { useValidatePOsMutation } from "../../redux/features/p2p/procurements";
import { useFetchExchageRatessQuery } from "../../redux/features/finance/exchange_rate";
import { RootState } from "../../redux/store";

// Helper component for displaying key-value pairs
const DetailItem = ({ label, value, highlight = false, children }: any) => (
  <div className="text-sm text-gray-700">
    <span className="font-semibold text-gray-900">{label}:</span>{" "}
    {children ? (
      children
    ) : (
      <span className={highlight ? "bg-amber-100 px-1.5 py-0.5 rounded" : ""}>
        {value || "-"}
      </span>
    )}
  </div>
);

// --- Main Component ---
const PoDetails = ({ order, setOpen, refetch }) => {
  const { user } = useSelector((state: RootState) => state.auth) as any;
  const { data: ratesData } = useFetchExchageRatessQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "",
    sortOrder: "",
  });
  const [makeDecision, { data: decisionData, isSuccess, error }] =
    useValidatePOsMutation();

  // --- Eligibility and Financial Calculation ---
  const fromLimit = user?.poApprovalLimit?.from ?? 0;
  const toLimit = user?.poApprovalLimit?.to ?? 0;
  const overallTotal = order?.gross_amount || 0;
  const currency = order?.currency;

  const getRate = (curr, rates) => {
    if (curr === "GHS") return 1;
    const rateObj = rates?.find(
      (rate) => rate.from === "GHS" && rate.to === curr
    );
    return rateObj ? rateObj.rate : null;
  };

  const rate = getRate(currency, ratesData?.data);
  const overallTotalInGHS = rate ? overallTotal / rate : null;

  console.log("rate", rate);

  const isEligible =
    overallTotalInGHS !== null &&
    overallTotalInGHS >= fromLimit &&
    overallTotalInGHS <= toLimit;

  // --- Handlers ---
  const handleClose = (e) => {
    if (e.target === e.currentTarget) setOpen(false);
  };

  const handleDecisionMaking = async (validate, order_id) => {
    const result = await Swal.fire({
      title: "Confirm Your Decision",
      text: validate
        ? "You are about to approve this purchase order."
        : "You are about to deny this purchase order. Please provide a note.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: validate ? "#28a745" : "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: validate ? "Yes, Approve" : "Yes, Reject",
      ...(validate === false && {
        input: "textarea",
        inputPlaceholder: "Enter reason for rejection...",
        inputValidator: (value) =>
          !value && "A reason is required to reject a PO.",
      }),
    });

    if (result.isConfirmed) {
      await makeDecision({
        valid: validate,
        id: order_id,
        notes: result.value || "",
      });
    }
  };

  useEffect(() => {
    if (isSuccess) {
      Swal.fire({
        title: decisionData?.message || "Decision recorded.",
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
          setOpen();
        }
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
  }, [isSuccess, error]);

  const renderActionFooter = () => {
    if (order.status !== "Pending") {
      return (
        <Alert
          message={`This PO has already been ${order.status}.`}
          description="No further action is required."
          type={order.status === "Approved" ? "success" : "error"}
          showIcon
        />
      );
    }

    if (!isEligible) {
      return (
        <Alert
          message="Approval Not Permitted"
          description={`The PO value (GHS ${formatNumber(
            overallTotalInGHS
          )}) is outside your approval range of GHS ${formatNumber(
            fromLimit
          )} - ${formatNumber(toLimit)}.`}
          type="warning"
          showIcon
        />
      );
    }

    // Eligible and Pending, show buttons
    return (
      <div className="flex justify-center items-center gap-6">
        <button
          onClick={() => handleDecisionMaking(true, order?._id)}
          className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white font-semibold rounded-md shadow-sm hover:bg-green-700 transition"
        >
          <IoMdCheckmark size={20} /> Approve
        </button>
        <button
          onClick={() => handleDecisionMaking(false, order?._id)}
          className="flex items-center gap-2 px-6 py-2 bg-red-600 text-white font-semibold rounded-md shadow-sm hover:bg-red-700 transition"
        >
          <TiCancel size={20} /> Reject
        </button>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex justify-end bg-black bg-opacity-60"
      onClick={handleClose}
    >
      <div className="w-full max-w-4xl h-full bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out">
        <header className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Purchase Order Details
          </h2>
          <button
            onClick={() => setOpen(false)}
            className="text-gray-500 hover:text-gray-800 text-2xl"
          >
            ×
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-6">
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              General Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 p-4 bg-white border rounded-lg shadow-sm">
              <div className="space-y-3">
                <DetailItem label="PO No" value={order?.po_no} />
                <DetailItem label="Date" value={formatDate(order?.createdAt)} />
                <DetailItem
                  label="Project"
                  value={`${order?.project_id?.description} - ${order?.project_id?.project_code}`}
                  highlight
                />
                <DetailItem label="Status" value={order?.status} highlight />
                <DetailItem label="Supplier" value={order?.supplier_id?.name} />
              </div>
              <div className="space-y-3">
                <DetailItem
                  label="Purchased By"
                  value={`${order?.created_by?.firstname} ${order?.created_by?.lastname}`}
                />
                 <DetailItem
                  label="Action By"
                  value={`${order?.updatedBy?.firstname} ${order?.updatedBy?.lastname}`}
                />
                <DetailItem label="Currency" value={order?.currency} />
                <DetailItem
                  label="Due Date"
                  value={formatDate2(order?.due_date)}
                />
                {order?.status === "Rejected" && (
                  <DetailItem label="Rejection Note" value={order?.notes} />
                )}
                  {order?.status === "Cancelled" && (
                  <DetailItem label="Cancellation Note" value={order?.notes} />
                )}
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              Line Items
            </h3>
            <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold text-gray-600">
                      Description
                    </th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-600">
                      UOM
                    </th>
                    <th className="px-4 py-2 text-right font-semibold text-gray-600">
                      Qty
                    </th>
                    <th className="px-4 py-2 text-right font-semibold text-gray-600">
                      Unit Price
                    </th>
                    <th className="px-4 py-2 text-right font-semibold text-gray-600">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {order?.items?.map((item) => (
                    <tr key={item._id}>
                      <td className="px-4 py-2">
                        <p className="font-medium text-gray-800">
                          {item?.code?.description}
                        </p>
                        <div className="flex gap-4 ">
                          <p className="text-xs text-gray-500 font-mono italic">
                            Code: {item?.code?.code}
                          </p>
                          <p className="text-xs text-gray-500 font-mono italic">
                            Part No: {item?.code?.pat_number}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-left">
                        {item?.code?.unit_of_measure}
                      </td>
                      <td className="px-4 py-2 text-right">{item?.quantity}</td>
                      <td className="px-4 py-2 text-right">
                        {formatNumber(item?.paid_price)}
                      </td>
                      <td className="px-4 py-2 text-right font-medium">
                        {formatNumber(item?.paid_total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              Financial Summary
            </h3>
            <div className="flex justify-end">
              <div className="w-full md:w-1/3 p-4 bg-white border rounded-lg shadow-sm space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium text-gray-800">
                    {formatNumber(order?.total_amount)}
                  </span>
                </div>
                {order?.extra_expenses?.map((expense) => (
                  <div
                    key={expense.description}
                    className="flex justify-between"
                  >
                    <span className="text-gray-600">
                      {expense.description}:
                    </span>
                    <span
                      className={`font-medium ${
                        expense.type === "Withholdings"
                          ? "text-red-600"
                          : "text-gray-800"
                      }`}
                    >
                      {expense.type === "Withholdings"
                        ? `(${formatNumber(expense.amount)})`
                        : formatNumber(expense.amount)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t mt-2">
                  <span className="font-bold text-base text-gray-900">
                    Net Total ({order?.currency}):
                  </span>
                  <span className="font-bold text-base text-gray-900">
                    {formatNumber(order?.gross_amount)}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="p-4 bg-gray-100 border-t">
          {renderActionFooter()}
        </footer>
      </div>
    </div>
  );
};

export default PoDetails;

// import { TiCancel } from "react-icons/ti";
// import {
//   formatDate,
//   formatDate2,
//   formatNumber,
// } from "../../utils/helperFunction";
// import { IoMdCheckmark } from "react-icons/io";
// import { styles } from "../../styles";
// import Swal from "sweetalert2";
// import { useValidatePOsMutation } from "../../redux/features/p2p/procurements";
// import { useEffect } from "react";
// import { RootState } from "../../redux/store";
// import { useSelector } from "react-redux";
// import { useFetchExchageRatessQuery } from "../../redux/features/finance/exchange_rate";

// const getExchangeRate = (currency, ratesData) => {
//   if (currency === "GHS") return 1;

//   const rateObj = ratesData?.find(
//     (rate) => rate.from === "GHS" && rate.to === currency
//   );
//   return rateObj ? rateObj.rate : null;
// };

// const convertToGHS = (amount, currency, ratesData) => {
//   const rate = getExchangeRate(currency, ratesData);
//   return rate ? amount / rate : null;
// };

// const PoDetails = ({ order, setOpen, refetch }: any) => {
//   const { user } = useSelector((state: RootState) => state.auth) as any;

//   // console.log("order", order)

//   const { data: ratesData } = useFetchExchageRatessQuery({
//     page: 1,
//     limit: -1,
//     searchTerm: "",
//     sortField: "",
//     sortOrder: "",
//   });
//   // Fetch necessary values
//   const poApprovalLimit = user?.poApprovalLimit || 0;
//   const currency = order?.currency;
//   const overallTotal = order?.gross_amount || 0;
//   // Convert overallTotal to USD
//   const overallTotalInGHS = convertToGHS(
//     overallTotal,
//     currency,
//     ratesData?.data
//   );

//   // Check approval eligibility
//   const isEligible =
//     overallTotalInGHS !== null && overallTotalInGHS <= poApprovalLimit;

//   // console.log("PO", order);
//   const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
//     if (e.target === e.currentTarget) {
//       setOpen(false);
//     }
//   };

//   const [
//     makeDecision,
//     { data: decisionData, isSuccess: decisionMade, error: decisionError },
//   ] = useValidatePOsMutation();

//   const handleDecisionMaking = async (validate, order_id) => {
//     console.log("order_id", order_id);
//     const result = await Swal.fire({
//       title: "Confirm Your Decision",
//       text: validate
//         ? "You are about to approve this purchase order. This action cannot be undone."
//         : "You are about to deny this purchase order. Please provide a note explaining your decision. This action cannot be undone.",
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: validate ? "#28a745" : "#d33",
//       cancelButtonColor: "#6b6a66",
//       confirmButtonText: validate ? "Yes, Approve" : "Yes, Reject",
//       cancelButtonText: "Cancel",
//       ...(validate === false && {
//         input: "textarea",
//         inputPlaceholder: "Enter your note here...",
//         inputValidator: (value) => {
//           if (!value) {
//             return "Please provide a note before proceeding.";
//           }
//         },
//       }),
//     });

//     if (result.isConfirmed) {
//       const note = result.value || "";
//       await makeDecision({
//         valid: validate,
//         id: order_id,
//         notes: note,
//       });
//     }
//   };

//   useEffect(() => {
//     if (decisionMade) {
//       const message = `${decisionData?.message}` || "Completed";
//       Swal.fire({
//         title: message,
//         icon: "success",
//         timer: 5000,
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       }).then((result) => {
//         if (result.isConfirmed || result.isDismissed) {
//           refetch();
//           setOpen();
//         }
//       });
//     }
//     if (decisionError) {
//       if ("data" in decisionError) {
//         const errorData = decisionError as any;
//         Swal.fire({
//           title: "Oops...",
//           text: errorData?.data?.error || "Something went wrong!",
//           icon: "error",
//           // timer: 5000,
//           confirmButtonColor: "#727cf5",
//           showConfirmButton: true,
//         });
//       }
//     }
//   }, [decisionMade, decisionError]);

//   return (
//     <div
//       className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
//       onClick={handleClose}
//     >
//       <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[80%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
//         <div className="p-4">
//           <div className="flex items-center justify-center fade-in">
//             <img src="/images/jodi-logo.png" alt="" />
//           </div>
//           <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
//             PO Details
//           </h1>

//           <div className="text-black">
//             <h1 className="font-bold">General Details</h1>
//             <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
//               {/* Left Column */}
//               <div className="space-y-4">
//                 <p className="text-sm">
//                   <span className="font-semibold text-black">PO NO:</span>{" "}
//                   <span className="">{order?.po_no}</span>
//                 </p>
//                 <p className="text-sm">
//                   <span className="font-semibold text-black">Date:</span>{" "}
//                   <span className="">{formatDate(new Date())}</span>
//                 </p>
//                 <p className="text-sm">
//                   <span className="font-semibold text-black bg-amber-100">
//                     Project:
//                   </span>{" "}
//                   <span className="bg-amber-100">
//                     {order?.project_id?.project_code == "JPROJ-001"
//                       ? "Global Inventory"
//                       : `${order?.project_id?.description} - ${order?.project_id?.project_code}`}
//                   </span>
//                 </p>
//                 <p className="text-sm">
//                   <span className="font-semibold text-black bg-amber-100">
//                     Status:
//                   </span>{" "}
//                   <span className="bg-amber-100">{order?.status || "-"}</span>
//                 </p>
//                 <p className="text-sm">
//                   <span className="font-semibold text-black">Supplier:</span>{" "}
//                   <span className="">{order?.supplier_id?.name || "-"}</span>
//                 </p>
//                 <p
//                   className="text-sm"
//                   title={order.notes}
//                   hidden={order?.status !== "Rejected"}
//                 >
//                   <span className="font-semibold text-black">Comment:</span>{" "}
//                   <span className="">{order?.notes || "-"}</span>
//                 </p>
//               </div>

//               {/* Right Column */}
//               <div className="space-y-4">
//                 <p className="text-sm">
//                   <span className="font-semibold text-black">
//                     Purchased By:
//                   </span>{" "}
//                   <span className="">
//                     {order?.created_by?.firstname +
//                       " " +
//                       order?.created_by?.lastname || "-"}
//                   </span>
//                 </p>
//                 <p className="text-sm text-red-600 font-extrabold">
//                   <span className="font-semibold text-black">Currency:</span>{" "}
//                   <span className="">{order?.currency}</span>
//                 </p>
//                 <p className="text-sm">
//                   <span className="font-semibold text-black">Due Date:</span>{" "}
//                   <span className="">{formatDate2(order?.due_date)}</span>
//                 </p>
//               </div>
//             </section>

//             <br />

//             {/* Items Table */}
//             <h1 className="font-bold">Line item(s)</h1>
//             <div className="overflow-x-auto">
//               <table className="table-auto w-full border-collapse border border-gray-300">
//                 <thead className="bg-gray-200 text-black text-xs">
//                   <tr>
//                     <th className="border border-gray-300 px-4 py-2 text-left">
//                       Code
//                     </th>
//                     <th className="border border-gray-300 px-4 py-2 text-left">
//                       Part No
//                     </th>
//                     <th className="border border-gray-300 px-4 py-2 text-left">
//                       Description
//                     </th>
//                     <th className="border border-gray-300 px-4 py-2 text-left">
//                       Unit
//                     </th>
//                     <th className="border border-gray-300 px-4 py-2 text-right">
//                       Qty
//                     </th>
//                     <th className="border border-gray-300 px-4 py-2 text-right">
//                       Unit Price ({order?.currency})
//                     </th>
//                     <th className="border border-gray-300 px-4 py-2 text-right">
//                       Total Price ({order?.currency})
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="text-xs">
//                   {order?.items?.map((item, index) => (
//                     <tr key={index}>
//                       <td className="border border-gray-300 px-4 py-2">
//                         {item?.code?.code}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2">
//                         {item?.code?.pat_number}
//                       </td>
//                       <td
//                         className="border border-gray-300 px-4 py-2 truncate-25"
//                         title={item?.code?.description}
//                       >
//                         {item?.code?.description}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2">
//                         {item?.code?.unit_of_measure}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-right">
//                         {item?.quantity}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-right">
//                         {item?.paid_price?.toFixed(2)}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-right">
//                         {item?.paid_total?.toFixed(2)}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>

//             <br />
//             <p className="text-sm bg-amber-50 flex justify-between mb-2">
//               <span className="font-bold text-black">Sub Total:</span>{" "}
//               <span className="">{formatNumber(order?.total_amount)}</span>{" "}
//             </p>

//             {order?.extra_expenses?.map((expense, i) => (
//               <p
//                 className="text-sm bg-amber-50 flex justify-between mb-2"
//                 key={i}
//               >
//                 <span className="font-bold text-black">
//                   {expense?.description}:
//                 </span>{" "}
//                 <span className="">
//                   {expense.type === "Withholdings"
//                     ? `(${formatNumber(expense?.amount)})`
//                     : expense.type == "Tax"
//                     ? `(${formatNumber(expense?.amount)})`
//                     : "" + formatNumber(expense?.amount)}
//                 </span>{" "}
//               </p>
//             ))}

//             <hr className="border-1 border-gray-800 my-4" />

//             <span className="flex text-base justify-between">
//               <span className="font-extrabold">
//                 Net Total({order?.currency}):{" "}
//               </span>{" "}
//               <span className="font-bold">
//                 {formatNumber(order?.gross_amount)}
//               </span>
//             </span>
//             <hr className="border-1 border-gray-800 my-4" />
//           </div>

//           <span
//             className="flex gap-20 justify-center mt-20"
//             hidden={!isEligible}
//           >
//             <button
//               className={`${styles.primary_button} !bg-green-700 hover:bg-green-600 disabled:!bg-green-100 disabled:pointer-events-none`}
//               onClick={() => handleDecisionMaking(true, order?._id)}
//               disabled={order.status !== "Pending"}
//             >
//               <IoMdCheckmark size={18} />
//               {"Approve"}
//             </button>
//             <button
//               className={`${styles.primary_button} !bg-red-700 hover:bg-reed-600 disabled:!bg-red-100 disabled:pointer-events-none`}
//               onClick={() => handleDecisionMaking(false, order?._id)}
//               disabled={order.status !== "Pending"}
//             >
//               <TiCancel size={18} />
//               {"Reject"}
//             </button>
//           </span>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PoDetails;
