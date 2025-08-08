import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
import { Alert } from "antd";
import { FaThumbsDown, FaThumbsUp } from "react-icons/fa";
import {
  formatDate,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";
import { useValidateExpenseRequestMutation } from "../../redux/features/finance/requisitions";
import { useFetchExchageRatessQuery } from "../../redux/features/finance/exchange_rate";
import { RootState } from "../../redux/store";

const ExpenseDetails = ({ expense, setOpen, refetch }) => {
  const { user } = useSelector((state: RootState) => state.auth) as any;
  const { data: ratesData } = useFetchExchageRatessQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "",
    sortOrder: "",
  });
  const [makeDecision, { data: decisionData, isSuccess, error }] =
    useValidateExpenseRequestMutation();

  // --- Eligibility and Financial Calculation ---
  const fromLimit = user?.expenseApprovalLimit?.from ?? 0;
  const toLimit = user?.expenseApprovalLimit?.to ?? 0;
  const overallTotal = expense?.total_amount || 0;
  const currency = expense?.currency;

  const getRate = (curr, rates) => {
    if (curr === "GHS") return 1;
    const rateObj = rates?.find(
      (rate) => rate.from === "GHS" && rate.to === curr
    );
    return rateObj ? rateObj.rate : null;
  };

  const rate = getRate(currency, ratesData?.data);
  const overallTotalInGHS = rate ? overallTotal / rate : null;

  const isEligible =
    overallTotalInGHS !== null &&
    overallTotalInGHS >= fromLimit &&
    overallTotalInGHS <= toLimit;

  // --- Handlers ---
  const handleClose = (e) => {
    if (e.target === e.currentTarget) setOpen(false);
  };

  const handleDecisionMaking = async (validate) => {
    const result = await Swal.fire({
      title: "Confirm Your Decision",
      text: validate
        ? "You are about to approve this expense."
        : "You are about to deny this expense. Please provide a reason.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: validate ? "#28a745" : "#d33",
      confirmButtonText: validate ? "Yes, Approve" : "Yes, Deny",
      cancelButtonColor: "#bbb",
      ...(validate === false && {
        input: "textarea",
        inputPlaceholder: "Enter reason for denial...",
        inputValidator: (value) =>
          !value && "A reason is required to deny an expense.",
      }),
    });

    if (result.isConfirmed) {
      await makeDecision({
        valid: validate,
        req_id: expense._id,
        comments: result.value || "",
      });
    }
  };

  useEffect(() => {
    if (isSuccess) {
      Swal.fire(
        "Success",
        decisionData?.message || "Decision recorded.",
        "success"
      ).then(() => {
        refetch();
        setOpen(false);
      });
    }
    if (error) {
      const errorData = error as any;
      Swal.fire(
        "Error",
        errorData?.data?.error || "An error occurred.",
        "error"
      );
    }
  }, [isSuccess, error, decisionData, refetch, setOpen]);

  // --- Render Action Footer Content ---
  const renderActionFooter = () => {
    if (expense.status !== "Pending") {
      return (
        <Alert
          message={`This expense has already been ${expense.status}.`}
          type={expense.status === "Approved" ? "success" : "error"}
          showIcon
        />
      );
    }
    if (!isEligible) {
      return (
        <Alert
          message="Approval Not Permitted"
          description={`The expense value (GHS ${formatNumber(
            overallTotalInGHS
          )}) is outside your approval range of GHS ${formatNumber(
            fromLimit
          )} - ${formatNumber(toLimit)}.`}
          type="warning"
          showIcon
        />
      );
    }
    return (
      <div className="flex justify-center items-center gap-6">
        <button
          onClick={() => handleDecisionMaking(true)}
          className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white font-semibold rounded-md shadow-sm hover:bg-green-700 transition"
        >
          <FaThumbsUp /> Approve
        </button>
        <button
          onClick={() => handleDecisionMaking(false)}
          className="flex items-center gap-2 px-6 py-2 bg-red-600 text-white font-semibold rounded-md shadow-sm hover:bg-red-700 transition"
        >
          <FaThumbsDown /> Deny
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
            Expense Request Details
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
                <DetailItem
                  label="Expense No"
                  value={expense?.expense_req_no}
                  highlight
                />
                <DetailItem
                  label="Expense Type"
                  value={expense?.type}
                  highlight
                />
                <DetailItem
                  label="Date"
                  value={formatDate(expense.createdAt)}
                />
                <DetailItem
                  label="Project"
                  value={`${expense.project_id?.description} (${expense.project_id?.project_code})`}
                />
                <DetailItem
                  label="Supplier"
                  highlight
                  value={`${expense.supplier_id?.name} | ${expense.supplier_id?.contact_number} | ${expense.supplier_id?.contact_email}`}
                />
                <DetailItem
                  label="Total Amount"
                  value={`${expense?.currency} ${formatNumber(
                    expense?.total_amount
                  )}`}
                />
              </div>
              <div className="space-y-3">
                <DetailItem
                  label="Receipt Required"
                  highlight
                  value={
                    expense?.requireReceipt ? (
                      <span className="text-green-600 font-mono italic font-extrabold">
                        Required
                      </span>
                    ) : (
                      <span className="text-black font-mono italic">
                        Not Required
                      </span>
                    )
                  }
                />
                <DetailItem label="Status" value={expense?.status} />

                <DetailItem
                  label="Created By"
                  value={`${expense?.created_by?.firstname} ${expense?.created_by?.lastname}`}
                />
                {expense?.validated_by && (
                  <DetailItem
                    label="Actioned By"
                    value={`${expense?.validated_by?.firstname} ${expense?.validated_by?.lastname}`}
                  />
                )}
                {expense?.comments && (
                  <DetailItem label="Comment" value={expense.notes} />
                )}
                {expense?.notes && (
                  <DetailItem label="Comment" value={expense.notes} />
                )}
              </div>
            </div>
          </section>

          {/* Render the specific details based on expense type */}
          {renderExpenseSpecifics(expense)}
        </main>

        <footer className="p-4 bg-gray-100 border-t">
          {renderActionFooter()}
        </footer>
      </div>
    </div>
  );
};

import axios from "axios";
import { AiOutlineFilePdf } from "react-icons/ai";

// Reusable DetailItem component
const DetailItem = ({ label, value, highlight = false, children }: any) => (
  <p className="text-sm text-gray-700">
    <span className="font-semibold text-gray-900">{label}:</span>{" "}
    {children ? (
      children
    ) : (
      <span className={highlight ? "bg-amber-100 px-1.5 py-0.5 rounded" : ""}>
        {value || "-"}
      </span>
    )}
  </p>
);

// --- Helper Functions ---
const viewDocument = async (id) => {
  Swal.fire({
    title: "Fetching Document...",
    didOpen: () => Swal.showLoading(),
  });
  try {
    const response = await axios.get(
      `${
        import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
      }/purchase/expense/fetch-documents?id=${id}`,
      { withCredentials: true }
    );
    Swal.close();
    const doc = response.data?.data?.[0];
    if (doc?.base64) {
      const byteCharacters = atob(doc.base64);
      const byteNumbers = Array.from(byteCharacters, (char) =>
        char.charCodeAt(0)
      );
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: doc.mimeType });
      window.open(URL.createObjectURL(blob), "_blank");
    } else {
      Swal.fire(
        "Not Found",
        "No document is attached to this expense.",
        "info"
      );
    }
  } catch (error) {
    Swal.fire("Error", "Could not fetch the document.", "error");
  }
};

const DocsButton = ({ id }) => (
  <button
    onClick={() => viewDocument(id)}
    className="inline-flex items-center gap-2 text-sm px-3 py-1 border border-green-500 text-green-600 rounded-full hover:bg-green-500 hover:text-white transition-colors"
  >
    <AiOutlineFilePdf /> View Doc
  </button>
);

// --- Specific Detail Sections ---

const FuelDetailsSection = ({ details, id }) => (
  <section className="p-4 bg-white border rounded-lg shadow-sm">
    <h4 className="font-semibold mb-3 text-gray-800">Fuel Details</h4>
    <div className="grid md:grid-cols-2 gap-x-8 gap-y-3">
      <DetailItem
        label="Cost Code"
        value={`${details.cc_id.code} - ${details.cc_id.description}`}
      />
      <DetailItem label="Amount" value={formatNumber(details.amount)} />
      <DetailItem
        label="Usage Duration"
        value={`${details.expected_hours} hrs`}
      />
      <DetailItem
        label="Period"
        value={`${formatDate2(details.from)} to ${formatDate2(details.to)}`}
      />
      <DetailItem label="Equipment">
        <ul className="list-disc pl-5">
          {details.equipments.map((e) => (
            <li key={e.asset_code}>
              {e.asset_name} ({e.asset_code})
            </li>
          ))}
        </ul>
      </DetailItem>
      <DetailItem label="Attachment">
        <DocsButton id={id} />
      </DetailItem>
    </div>
  </section>
);

const TravelDetailsSection = ({ details, id }) => (
  <section className="p-4 bg-white border rounded-lg shadow-sm">
    <h4 className="font-semibold mb-3 text-gray-800">Travel Details</h4>
    <div className="grid md:grid-cols-2 gap-x-8 gap-y-3">
      <DetailItem
        label="Cost Code"
        value={`${details.cc_id.code} - ${details.cc_id.description}`}
      />
      <DetailItem label="Amount" value={formatNumber(details.amount)} />
      <DetailItem label="Justification" value={details.justification} />
      <DetailItem label="Traveler(s) details">
        <ul className="list-disc pl-5">
          {details.individuals.map((i) => (
            <li key={i.staff_id}>
              {i.firstname} {i.lastname}
            </li>
          ))}
        </ul>
        {details.description}
      </DetailItem>
      <DetailItem label="Attachment">
        <DocsButton id={id} />
      </DetailItem>
    </div>
  </section>
);

const OtherDetailsSection = ({ details, total_amount, currency, id }: any) => (
  <section>
    <div className="flex justify-between">
      <h4 className="font-semibold mb-3 text-gray-800">Expense Items</h4>

      <div className="text-right ">
        <DocsButton id={id} />
      </div>
      <DetailItem
        label="Total Amount"
        value={`${currency} ${formatNumber(total_amount)}`}
      />
    </div>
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
          {details.map((item) => (
            <tr key={item._id}>
              <td className="px-4 py-2">
                <p className="font-medium text-gray-800">{item.description}</p>
                <p className="text-xs text-gray-500 font-mono italic">
                  Cost Code: {item.cc_id.code}
                </p>
              </td>
              <td className="px-4 py-2 text-left">{item?.uom ?? "-"}</td>
              <td className="px-4 py-2 text-right">{item.quantity ?? "-"}</td>
              <td className="px-4 py-2 text-right">
                {formatNumber(item.unit_price)}
              </td>
              <td className="px-4 py-2 text-right font-medium">
                {formatNumber(item.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div className="text-right mt-2">
      <DocsButton id={id} />
    </div>
  </section>
);

const JobCardDetailsSection = ({ details, id }) => (
  <section className="space-y-4">
    <h4 className="font-semibold text-gray-800">Job Card Details</h4>
    {details.map((item, index) => (
      <div key={index} className="p-4 bg-white border rounded-lg shadow-sm">
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-3">
          <DetailItem
            label="Cost Code"
            value={`${item.cc_id.code} - ${item.cc_id.description}`}
          />
          <DetailItem label="Amount" value={formatNumber(item.amount)} />
          <DetailItem
            label="Equipment"
            value={`${item.equipment_id.asset_name} (${item.equipment_id.asset_code})`}
          />
          <DetailItem label="Service Description" value={item.description} />
          <DetailItem label="Parts to be Serviced" value={item.part_replaced} />
          <DetailItem label="Attachment">
            <DocsButton id={id} />
          </DetailItem>
        </div>
      </div>
    ))}
  </section>
);

const CompensationDetailsSection = ({ details, id }) => (
  <section className="p-4 bg-white border rounded-lg shadow-sm">
    <h4 className="font-semibold mb-3 text-gray-800">Compensation Details</h4>
    {/* Main Compensation Info */}
    <div className="grid md:grid-cols-2 gap-x-8 gap-y-3">
      <DetailItem
        label="Cost Code"
        value={`${details.cc_id.code} - ${details.cc_id.description}`}
      />
      <DetailItem label="Amount" value={formatNumber(details.amount)} />
      <DetailItem label="Compensation Type" value={details.type} />
      <DetailItem label="Description" value={details.description} />
      <DetailItem label="Attachment">
        <DocsButton id={id} />
      </DetailItem>
    </div>

    {/* Recipient Details (Conditional) */}
    <div className="mt-4 pt-4 border-t">
      <h5 className="font-semibold text-gray-700 mb-2">Recipient Details</h5>
      {details.employee && (
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-3">
          <DetailItem
            label="Full Name"
            value={`${details.employee.firstname} ${details.employee.lastname}`}
          />
          <DetailItem label="Wage Type" value={details.employee.wage_type} />
          <DetailItem
            label={
              details.employee.wage_type === "Clock_in"
                ? "Hourly Rate"
                : "Salary"
            }
            value={formatNumber(details.employee.hourly_rate)}
          />
          <DetailItem
            label="Bank Account"
            value={`${details.employee.bank_account_name} - ${details.employee.bank_account_number}`}
          />
        </div>
      )}
      {details.consultant && (
        <DetailItem label="Consultant Name" value={details.consultant.name} />
      )}
    </div>
  </section>
);

// --- Main Rendering Function ---
export const renderExpenseSpecifics = (expense) => {
  if (!expense) return null;

  switch (expense.type) {
    case "Fuel":
      return (
        <FuelDetailsSection details={expense.fuelDetails} id={expense._id} />
      );
    case "Travel":
      return (
        <TravelDetailsSection
          details={expense.travelDetails}
          id={expense._id}
        />
      );
    case "Job Card":
      return (
        <JobCardDetailsSection
          details={expense.jobCardDetails}
          id={expense._id}
        />
      );
    case "Compensation":
      return (
        <CompensationDetailsSection
          details={expense.compensationDetails}
          id={expense._id}
        />
      );
    case "Other":
      return (
        <OtherDetailsSection
          details={
            expense.otherDetails ||
            expense.pettyCashDetails ||
            expense.jobCardDetails
          }
          total_amount={expense.total_amount}
          currency={expense.currency}
          id={expense._id}
        />
      );
    default:
      return (
        <div className="p-4 bg-white border rounded-lg shadow-sm">
          No specific details available for this expense type.
        </div>
      );
  }
};

export default ExpenseDetails;

// import { useEffect, useState } from "react";
// import {
//   formatDate,
//   formatDate2,
//   formatNumber,
// } from "../../utils/helperFunction";
// import Swal from "sweetalert2";
// import { AiOutlineFilePdf } from "react-icons/ai";
// import axios from "axios";
// import { FaThumbsDown, FaThumbsUp } from "react-icons/fa";
// import { useValidateExpenseRequestMutation } from "../../redux/features/finance/requisitions";
// import { useSelector } from "react-redux";
// import { RootState } from "../../redux/store";
// import { useFetchExchageRatessQuery } from "../../redux/features/finance/exchange_rate";
// import { styles } from "../../styles";

// const formatAssets = (assets) => {
//   return assets?.map((asset) => ({
//     code: asset.asset_code,
//     name: asset.asset_name,
//   }));
// };

// function listEmployees(employees) {
//   const DISPLAY_LIMIT = 10;

//   const namesWithIndex = employees.map(
//     (employee, index) =>
//       `${employee.firstname} ${employee.lastname} (${employee.staff_id})`
//   );

//   if (namesWithIndex.length > DISPLAY_LIMIT) {
//     const visibleNames = namesWithIndex.slice(0, DISPLAY_LIMIT).join(", ");
//     const remaining = namesWithIndex.length - DISPLAY_LIMIT;
//     return `${visibleNames}, and ${remaining} others`;
//   }

//   return namesWithIndex.join(", ");
// }

// const getExchangeRate = (currency, ratesData) => {
//   if (currency === "GHS") return 1;

//   const rateObj = ratesData?.find(
//     (rate) => rate.from === "GHS" && rate.to === currency
//   );
//   return rateObj ? rateObj.rate : null;
// };

// const convertToUSD = (amount, currency, ratesData) => {
//   const rate = getExchangeRate(currency, ratesData);
//   return rate ? amount / rate : null;
// };

// const ExpenseDetails = ({ expense, setOpen, refetch }: any) => {
//   const { user } = useSelector((state: RootState) => state.auth) as any;

//   const { data: ratesData } = useFetchExchageRatessQuery({
//     page: 1,
//     limit: -1,
//     searchTerm: "",
//     sortField: "",
//     sortOrder: "",
//   });
//   // Fetch necessary values
//   const expenseApprovalLimit = user?.expenseApprovalLimit || 0;
//   const currency = expense?.currency;
//   const overallTotal = expense?.total_amount || 0;

//   // Convert overallTotal to USD
//   const overallTotalInGHS = convertToUSD(
//     overallTotal,
//     currency,
//     ratesData?.data
//   );

//   // Check approval eligibility
//   const isEligible =
//     overallTotalInGHS !== null && overallTotalInGHS <= expenseApprovalLimit;

//   const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
//     if (e.target === e.currentTarget) {
//       // setOrder()
//       setOpen(false);
//     }
//   };

//   const viewDocument = async (id) => {
//     try {
//       const response = await axios.get(
//         `${
//           import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
//         }/purchase/expense/fetch-documents?id=${id}`,
//         { withCredentials: true }
//       );

//       const documents = response?.data?.data;

//       if (documents && documents.length > 0) {
//         const popup = window.open(
//           "",
//           "DocumentsPopup",
//           "width=1000,height=800,scrollbars=yes,resizable=yes"
//         );

//         if (!popup) {
//           Swal.fire({
//             title: "Popup Blocked",
//             text: "Your browser blocked the document popups. Please allow popups for this site.",
//             icon: "warning",
//             confirmButtonColor: "#727cf5",
//             showConfirmButton: true,
//           });
//           return;
//         }

//         popup.document.write(
//           "<html><head><title>Documents</title></head><body>"
//         );
//         popup.document.write("<h1>Available Documents</h1>");
//         popup.document.write(
//           "<div style='display: flex; flex-direction: column;'>"
//         );

//         documents.forEach((doc, index) => {
//           const { base64, mimeType, name } = doc;

//           if (base64) {
//             try {
//               const base64Data = base64.includes(",")
//                 ? base64.split(",")[1]
//                 : base64;
//               const sanitizedBase64 = base64Data.replace(
//                 /[^A-Za-z0-9+/=]/g,
//                 ""
//               );
//               const paddedBase64 = sanitizedBase64.padEnd(
//                 Math.ceil(sanitizedBase64.length / 4) * 4,
//                 "="
//               );

//               const byteCharacters = atob(paddedBase64);
//               const byteNumbers = Array.from(byteCharacters, (char) =>
//                 char.charCodeAt(0)
//               );
//               const byteArray = new Uint8Array(byteNumbers);

//               const blob = new Blob([byteArray], {
//                 type: mimeType || "application/pdf",
//               });
//               const blobUrl = URL.createObjectURL(blob);

//               // Create a div element to display each document as an iframe or embed element
//               popup.document.write(`
//                 <div style="margin-bottom: 20px;">
//                   <h3>${name || `Document ${index + 1}`}</h3>
//                   <embed src="${blobUrl}" type="${
//                 mimeType || "application/pdf"
//               }" width="800" height="600" />
//                 </div>
//               `);

//               // Revoke Blob URL after a while to release memory
//               setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
//             } catch (error) {
//               console.error(`Error opening document ${doc.id}:`, error);
//               popup.document.write(`
//                 <div>
//                   <p>Error opening document ${doc.id}</p>
//                 </div>
//               `);
//             }
//           } else {
//             popup.document.write(`
//               <div>
//                 <p>Missing content for document ${doc.id || "unknown"}.</p>
//               </div>
//             `);
//           }
//         });

//         popup.document.write("</div></body></html>");
//         popup.document.close();
//       } else {
//         Swal.fire({
//           title: "No Documents",
//           text: "No documents are available for this requisition.",
//           icon: "info",
//           confirmButtonColor: "#727cf5",
//           showConfirmButton: true,
//         });
//       }
//     } catch (error) {
//       Swal.fire({
//         title: "Oops...",
//         text: error?.response?.data?.error || "Something went wrong!",
//         icon: "error",
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       });
//       console.error("Failed to fetch document content:", error);
//     }
//   };

//   const [
//     makeDecision,
//     { data: decisionData, isSuccess: decisionMade, error: decisionError },
//   ] = useValidateExpenseRequestMutation();

//   const handleDecisionMaking = async (validate, order_id) => {
//     const result = await Swal.fire({
//       title: "Confirm Your Decision",
//       text: validate
//         ? "You are about to approve this request. This action cannot be undone."
//         : "You are about to deny this request. Please provide a note explaining your decision. This action cannot be undone.",
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: validate ? "#28a745" : "#d33",
//       cancelButtonColor: "#6b6a66",
//       confirmButtonText: validate ? "Yes, Approve" : "Yes, Deny",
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
//         req_id: order_id,
//         comments: note,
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

//   // console.log("expense", expense);

//   const formattedAssets = formatAssets(expense?.fuelDetails?.equipments) || [];

//   return (
//     <>
//       <div
//         className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
//         onClick={handleClose}
//       >
//         <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
//           <div className="p-4">
//             <div className="flex items-center justify-center fade-in">
//               <img src="/images/jodi-logo.png" alt="" />
//             </div>
//             <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
//               Expense Details
//             </h1>

//             <div className="text-black">
//               <h1 className="font-bold">General Details</h1>
//               <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
//                 {/* Left Column */}
//                 <div className="space-y-4">
//                   <p className="text-sm">
//                     <span className="font-semibold text-black bg-amber-50">
//                       Expense No:
//                     </span>{" "}
//                     <span className="bg-amber-50">
//                       {expense?.expense_req_no}
//                     </span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black bg-amber-50">
//                       Expense Type:
//                     </span>{" "}
//                     <span className="bg-amber-50">{expense?.type || "-"}</span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">Date:</span>{" "}
//                     <span className="">{formatDate(expense.createdAt)}</span>
//                   </p>
//                   <p className="text-sm" title={expense.comments}>
//                     <span className="font-semibold text-black">Comment:</span>{" "}
//                     <span className="">{expense?.comments || "-"}</span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black bg-amber-50">
//                       Project Name:
//                     </span>{" "}
//                     <span className="bg-amber-50">
//                       {expense.project_id?.description}
//                     </span>
//                   </p>
//                 </div>

//                 {/* Right Column */}
//                 <div className="space-y-4">
//                   <p className="text-sm">
//                     <span className="font-semibold text-black bg-amber-50">
//                       Project Code:
//                     </span>{" "}
//                     <span className="bg-amber-50">
//                       {expense.project_id?.project_code}
//                     </span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black bg-amber-50">
//                       Status:
//                     </span>{" "}
//                     <span className="bg-amber-50">
//                       {expense?.status || "-"}
//                     </span>
//                   </p>

//                   <p className="text-sm">
//                     <span className="font-semibold text-black">
//                       Created By:
//                     </span>{" "}
//                     <span className="">
//                       {expense?.created_by &&
//                         expense?.created_by?.firstname +
//                           " " +
//                           expense?.created_by?.lastname}{" "}
//                     </span>
//                   </p>
//                   <p className="text-sm">
//                     <span className="font-semibold text-black">Action By:</span>{" "}
//                     <span className="">
//                       {expense?.validated_by &&
//                         expense?.validated_by?.firstname +
//                           " " +
//                           expense?.validated_by?.lastname}{" "}
//                     </span>
//                   </p>
//                   <p className="text-sm font-bold bg-amber-100">
//                     <span className="font-semibold text-black">Currency:</span>{" "}
//                     <span className="">{expense?.currency || "-"}</span>
//                   </p>
//                 </div>
//               </section>

//               <br />

//               <h1 className="font-bold flex justify-between">
//                 Line item(s){" "}
//                 {expense?.total_amount && (
//                   <div className="flex gap-3">
//                     Overall Total: {formatNumber(expense?.total_amount)}
//                   </div>
//                 )}
//               </h1>

//               {expense.type === "Fuel" && expense?.fuelDetails && (
//                 <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
//                   {/* Left Column */}
//                   <div className="space-y-4">
//                     <p className="text-sm">
//                       <span className="font-semibold text-black bg-amber-50">
//                         Cost Code Item:
//                       </span>{" "}
//                       <span className="bg-amber-50 font-extrabold">
//                         {expense?.fuelDetails?.cc_id?.code +
//                           ". " +
//                           expense?.fuelDetails?.cc_id?.description}
//                       </span>
//                     </p>
//                     <p className="text-sm">
//                       <span className="font-semibold text-black bg-amber-50">
//                         Amount:
//                       </span>{" "}
//                       <span className="bg-amber">
//                         {formatNumber(expense?.fuelDetails?.amount) || "0.00"}
//                       </span>
//                     </p>
//                     <p className="text-sm">
//                       <span className="font-semibold text-black">
//                         Usage Duration:
//                       </span>{" "}
//                       <span className="">
//                         {expense?.fuelDetails?.expected_hours + " hrs"}
//                       </span>
//                     </p>
//                     <p className="text-sm">
//                       <span className="font-semibold text-black bg-amber-50">
//                         Equipments to be Allocated:
//                       </span>{" "}
//                       <span className="bg-amber-50">
//                         <ul>
//                           {expense?.fuelDetails &&
//                             formattedAssets.map((asset, index) => (
//                               <li key={index}>
//                                 <strong>Code:</strong> {asset.code} |{" "}
//                                 <strong>Name:</strong> {asset.name}
//                               </li>
//                             ))}
//                         </ul>
//                       </span>
//                     </p>
//                   </div>

//                   {/* Right Column */}
//                   <div className="space-y-4">
//                     <p className="text-sm">
//                       <span className="font-semibold text-black">
//                         Start Date of Fuel Usage:
//                       </span>{" "}
//                       <span className="">
//                         {formatDate2(expense?.fuelDetails?.from)}
//                       </span>
//                     </p>
//                     <p className="text-sm">
//                       <span className="font-semibold text-black">
//                         End Date of Fuel Usage:
//                       </span>{" "}
//                       <span className="">
//                         {formatDate2(expense?.fuelDetails?.to)}
//                       </span>
//                     </p>
//                     <p className="text-sm flex gap-2">
//                       <span className="font-semibold text-black">
//                         Attached DOC:
//                       </span>{" "}
//                       <span className="flex items-center justify-center gap-4">
//                         <span
//                           className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
//                           title="View Document"
//                           onClick={() => viewDocument(expense?._id)}
//                         >
//                           <AiOutlineFilePdf size={14} /> Docs
//                         </span>
//                       </span>
//                     </p>
//                   </div>
//                 </section>
//               )}

//               {expense.type === "Travel" && expense?.travelDetails && (
//                 <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
//                   {/* Left Column */}
//                   <div className="space-y-4">
//                     <p className="text-sm">
//                       <span className="font-semibold text-black bg-amber-50">
//                         Cost Code Item:
//                       </span>{" "}
//                       <span className="bg-amber-50 font-extrabold">
//                         {expense?.travelDetails?.cc_id?.code +
//                           ". " +
//                           expense?.travelDetails?.cc_id?.description}
//                       </span>
//                     </p>
//                     <p className="text-sm">
//                       <span className="font-semibold text-black bg-amber-50">
//                         Amount:
//                       </span>{" "}
//                       <span className="bg-amber-50 font-extrabold">
//                         {formatNumber(expense?.travelDetails?.amount) || "0.00"}
//                       </span>
//                     </p>

//                     <p className="text-sm">
//                       <span className="font-semibold text-black bg-amber-50">
//                         Justification
//                       </span>{" "}
//                       <span className="bg-amber">
//                         {expense?.travelDetails?.justification}
//                       </span>
//                     </p>
//                     <p className="text-sm flex gap-2">
//                       <span className="font-semibold text-black">
//                         Attached DOC:
//                       </span>{" "}
//                       <span className="flex items-center justify-center gap-4">
//                         <span
//                           className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
//                           title="View Document"
//                           onClick={() => viewDocument(expense?._id)}
//                         >
//                           <AiOutlineFilePdf size={14} /> Docs
//                         </span>
//                       </span>
//                     </p>
//                   </div>

//                   {/* Right Column */}
//                   <div className="space-y-4">
//                     <p className="text-sm">
//                       <span className="font-semibold text-black bg-amber-50">
//                         Traveler(s)
//                       </span>{" "}
//                       <span className="bg-amber">
//                         {listEmployees(expense?.travelDetails?.individuals)}
//                       </span>
//                     </p>
//                   </div>
//                 </section>
//               )}

//               {expense.type === "Petty Cash" &&
//                 expense?.pettyCashDetails &&
//                 expense?.pettyCashDetails?.map((item, i) => (
//                   <section
//                     className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
//                     key={i}
//                   >
//                     {/* Left Column */}
//                     <div className="space-y-4">
//                       <p className="text-sm">
//                         <span className="font-semibold text-black bg-amber-50">
//                           Cost Code Item:
//                         </span>{" "}
//                         <span className="bg-amber-50">
//                           {item?.cc_id?.code + ". " + item?.cc_id?.description}
//                         </span>
//                       </p>
//                       <p className="text-sm">
//                         <span className="font-semibold text-black">
//                           Justification:
//                         </span>{" "}
//                         <span className="">{item?.justify_provision}</span>
//                       </p>

//                       <p className="text-sm">
//                         <span className="font-semibold text-black bg-amber-50">
//                           Amount:
//                         </span>{" "}
//                         <span className="bg-amber-50 font-extrabold">
//                           {formatNumber(item?.amount)}
//                         </span>
//                       </p>
//                     </div>

//                     {/* Right Column */}
//                     <div className="space-y-4">
//                       <p className="text-sm flex gap-2">
//                         <span className="font-semibold text-black">
//                           Attached DOC:
//                         </span>{" "}
//                         <span className="flex items-center justify-center gap-4">
//                           <span
//                             className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
//                             title="View Document"
//                             onClick={() => viewDocument(expense?._id)}
//                           >
//                             <AiOutlineFilePdf size={14} /> Docs
//                           </span>
//                         </span>
//                       </p>
//                     </div>
//                   </section>
//                 ))}

//               {expense.type === "Job Card" &&
//                 expense?.jobCardDetails &&
//                 expense?.jobCardDetails?.map((item, i) => (
//                   <section
//                     className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
//                     key={i}
//                   >
//                     {/* Left Column */}
//                     <div className="space-y-4">
//                       <p className="text-sm">
//                         <span className="font-semibold text-black bg-amber-50">
//                           Cost Code Item:
//                         </span>{" "}
//                         <span className="bg-amber-50">
//                           {item?.cc_id?.code + ". " + item?.cc_id?.description}
//                         </span>
//                       </p>

//                       <p className="text-sm">
//                         <span className="font-semibold text-black">
//                           Equipment:
//                         </span>{" "}
//                         <div>
//                           <strong>Code:</strong>{" "}
//                           {item?.equipment_id?.asset_code} |{" "}
//                           <strong>Name:</strong>{" "}
//                           {item?.equipment_id?.asset_name}
//                         </div>
//                       </p>
//                       <p className="text-sm">
//                         <span className="font-semibold text-black">
//                           Part(s) to be serviced.:
//                         </span>{" "}
//                         <span className="">{item?.part_replaced}</span>
//                       </p>
//                     </div>

//                     {/* Right Column */}
//                     <div className="space-y-4">
//                       <p className="text-sm">
//                         <span className="font-semibold text-black">
//                           Service Description:
//                         </span>{" "}
//                         <span className="">{item?.description}</span>
//                       </p>

//                       <p className="text-sm">
//                         <span className="font-semibold text-black bg-amber-50">
//                           Amount:
//                         </span>{" "}
//                         <span className="bg-amber-50">
//                           {formatNumber(item?.amount)}
//                         </span>
//                       </p>
//                       <p className="text-sm flex gap-2">
//                         <span className="font-semibold text-black">
//                           Attached DOC:
//                         </span>{" "}
//                         <span className="flex items-center justify-center gap-4">
//                           <span
//                             className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
//                             title="View Document"
//                             onClick={() => viewDocument(expense?._id)}
//                           >
//                             <AiOutlineFilePdf size={14} /> Docs
//                           </span>
//                         </span>
//                       </p>
//                     </div>
//                   </section>
//                 ))}

//               {expense.type === "Compensation" &&
//                 expense?.compensationDetails && (
//                   <>
//                     <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
//                       {/* Left Column */}
//                       <div className="space-y-4">
//                         <p className="text-sm">
//                           <span className="font-semibold text-black bg-amber-50">
//                             Cost Code Item:
//                           </span>{" "}
//                           <span className="bg-amber-50 font-extrabold">
//                             {expense?.compensationDetails?.cc_id?.code +
//                               ". " +
//                               expense?.compensationDetails?.cc_id?.description}
//                           </span>
//                         </p>
//                         <p className="text-sm">
//                           <span className="font-semibold text-black bg-amber-50">
//                             Compensation Type
//                           </span>{" "}
//                           <span className="bg-amber-50">
//                             {expense?.compensationDetails?.type}
//                           </span>
//                         </p>
//                         <p className="text-sm">
//                           <span className="font-semibold text-black bg-amber-50">
//                             Amount:
//                           </span>{" "}
//                           <span className="bg-amber-50 font-extrabold">
//                             {formatNumber(
//                               expense?.compensationDetails?.amount
//                             ) || "0.00"}
//                           </span>
//                         </p>
//                       </div>

//                       {/* Right Column */}
//                       <div className="space-y-4">
//                         <p
//                           className="text-sm"
//                           hidden={
//                             !expense?.compensationDetails?.consultant?.name
//                           }
//                         >
//                           <span className="font-semibold text-black bg-amber-50">
//                             Recipient:
//                           </span>{" "}
//                           <span className="bg-amber-50">
//                             {expense?.compensationDetails?.consultant?.name}
//                           </span>
//                         </p>
//                         <p className="text-sm">
//                           <span className="font-semibold text-black">
//                             Description
//                           </span>{" "}
//                           <span className="bg-amber">
//                             {expense?.compensationDetails?.description}
//                           </span>
//                         </p>
//                         <p className="text-sm flex gap-2">
//                           <span className="font-semibold text-black">
//                             Attached DOC:
//                           </span>{" "}
//                           <span className="flex items-center justify-center gap-4">
//                             <span
//                               className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
//                               title="View Document"
//                               onClick={() => viewDocument(expense?._id)}
//                             >
//                               <AiOutlineFilePdf size={14} /> Docs
//                             </span>
//                           </span>
//                         </p>
//                       </div>
//                     </section>
//                     <section
//                       className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
//                       hidden={!expense?.compensationDetails?.employee}
//                     >
//                       {/* Left Column */}
//                       <div className="space-y-4">
//                         <p className="text-sm">
//                           <span className="font-semibold text-black">
//                             Full Name:
//                           </span>{" "}
//                           <span className="">
//                             {expense?.compensationDetails?.employee &&
//                               `${expense?.compensationDetails?.employee?.firstname} ${expense?.compensationDetails?.employee?.lastname} ${expense?.compensationDetails?.employee?.other_names}`}
//                           </span>
//                         </p>
//                         <p className="text-sm">
//                           <span className="font-semibold text-black">
//                             Gender:
//                           </span>{" "}
//                           <span className="">
//                             {expense?.compensationDetails?.employee?.gender}
//                           </span>
//                         </p>

//                         <p className="text-sm">
//                           <span className="font-semibold text-black">
//                             {expense?.compensationDetails?.employee
//                               ?.wage_type == "Clock_in"
//                               ? "Hourly Rate:"
//                               : "Salary:"}{" "}
//                           </span>{" "}
//                           <span className="">
//                             {
//                               expense?.compensationDetails?.employee
//                                 ?.hourly_rate
//                             }
//                           </span>
//                         </p>
//                         <p className="text-sm">
//                           <span className="font-semibold text-black">
//                             Account Number:
//                           </span>{" "}
//                           <span className="">
//                             {
//                               expense?.compensationDetails?.employee
//                                 ?.bank_account_number
//                             }
//                           </span>
//                         </p>
//                       </div>

//                       {/* Right Column */}
//                       <div className="space-y-4">
//                         <p className="text-sm">
//                           <span className="font-semibold text-black">
//                             Date of Birth:
//                           </span>{" "}
//                           <span className="">
//                             {formatDate2(
//                               expense?.compensationDetails?.employee
//                                 ?.date_of_birth
//                             )}
//                           </span>
//                         </p>
//                         <p className="text-sm">
//                           <span className="font-semibold text-black">
//                             Wage Type:
//                           </span>{" "}
//                           <span className="">
//                             {expense?.compensationDetails?.employee?.wage_type}
//                           </span>
//                         </p>
//                         <p className="text-sm">
//                           <span className="font-semibold text-black">
//                             Bank Account Name:
//                           </span>{" "}
//                           <span className="">
//                             {
//                               expense?.compensationDetails?.employee
//                                 ?.bank_account_name
//                             }
//                           </span>
//                         </p>
//                       </div>
//                     </section>
//                   </>
//                 )}

//               {expense.type === "Other" &&
//                 expense?.otherDetails?.length > 0 && (
//                   <div className="overflow-x-auto">
//                     <table className="table-auto w-full border-collapse border border-gray-300">
//                       <thead className="bg-gray-200 text-black text-xs">
//                         <tr>
//                           <th className="border border-gray-300 px-4 py-2 text-left">
//                             Cost Code
//                           </th>
//                           <th
//                             className={`${styles.wide_tb_th} border border-gray-300 text-left`}
//                           >
//                             Order Description
//                           </th>
//                           <th className="border border-gray-300 px-4 py-2 text-right">
//                             Qty
//                           </th>
//                           <th className="border border-gray-300 px-4 py-2 text-left">
//                             UOM
//                           </th>
//                           <th className="border border-gray-300 px-4 py-2 text-right">
//                             Unit Price ({expense.currency})
//                           </th>
//                           <th className="border border-gray-300 px-4 py-2 text-right">
//                             Total Price ({expense.currency})
//                           </th>
//                           <th className="border border-gray-300 px-4 py-2 text-right">
//                             Doc
//                           </th>
//                         </tr>
//                       </thead>
//                       <tbody className="text-xs">
//                         {expense.otherDetails.map((item, index) => (
//                           <tr key={index}>
//                             <td className="border border-gray-300 px-4 py-2 font-bold">
//                               {`(${item?.cc_id?.code}) ${item?.cc_id?.description}`}
//                             </td>
//                             <td className="border border-gray-300 px-4 py-2">
//                               {item?.description}
//                             </td>
//                             <td className="border border-gray-300 px-4 py-2 text-right">
//                               {item?.quantity ?? "-"}
//                             </td>
//                             <td className="border border-gray-300 px-4 py-2 text-left">
//                               {item?.uom ?? "-"}
//                             </td>
//                             <td className="border border-gray-300 px-4 py-2 text-right">
//                               {formatNumber(item?.unit_price) ?? "-"}
//                             </td>
//                             <td className="border border-gray-300 px-4 py-2 text-right">
//                               {formatNumber(item?.amount)}
//                             </td>
//                             <td className="border border-gray-300 px-2 py-2 text-right">
//                               <span className="flex items-center justify-center">
//                                 <span
//                                   className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
//                                   title="View Document"
//                                   onClick={() => viewDocument(expense?._id)}
//                                 >
//                                   <AiOutlineFilePdf size={14} /> Docs
//                                 </span>
//                               </span>
//                             </td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 )}
//               <br />

//               <span
//                 className="flex gap-20 justify-center mt-10"
//                 hidden={!isEligible}
//               >
//                 <button
//                   className="border bg-green-600 border-[#4caf50] text-[#fff] hover:text-[white] flex gap-2 items-center py-1 px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer disabled:!bg-green-100 disabled:pointer-events-none"
//                   onClick={() => handleDecisionMaking(true, expense?._id)}
//                   disabled={expense.status !== "Pending"}
//                 >
//                   <FaThumbsUp size={18} />
//                   {"Approve"}
//                 </button>
//                 <button
//                   className="border bg-red-600 border-red-500 text-[#fff] hover:text-[white] flex gap-2 items-center py-1 px-3 rounded-full hover:bg-red-500 transition-all duration-300 cursor-pointer disabled:!bg-red-100 disabled:pointer-events-none"
//                   onClick={() => handleDecisionMaking(false, expense?._id)}
//                   disabled={expense.status !== "Pending"}
//                 >
//                   <FaThumbsDown size={18} />
//                   {"Deny"}
//                 </button>
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default ExpenseDetails;
