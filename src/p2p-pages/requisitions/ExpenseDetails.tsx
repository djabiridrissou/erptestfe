import { useEffect, useState } from "react";
import {
  formatDate,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { AiOutlineFilePdf } from "react-icons/ai";
import axios from "axios";
import { FaThumbsDown, FaThumbsUp } from "react-icons/fa";
import { useValidateExpenseRequestMutation } from "../../redux/features/finance/requisitions";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { useFetchExchageRatessQuery } from "../../redux/features/finance/exchange_rate";
import { styles } from "../../styles";

const formatAssets = (assets) => {
  return assets?.map((asset) => ({
    code: asset.asset_code,
    name: asset.asset_name,
  }));
};

function listEmployees(employees) {
  const DISPLAY_LIMIT = 10;

  const namesWithIndex = employees.map(
    (employee, index) =>
      `${employee.firstname} ${employee.lastname} (${employee.staff_id})`
  );

  if (namesWithIndex.length > DISPLAY_LIMIT) {
    const visibleNames = namesWithIndex.slice(0, DISPLAY_LIMIT).join(", ");
    const remaining = namesWithIndex.length - DISPLAY_LIMIT;
    return `${visibleNames}, and ${remaining} others`;
  }

  return namesWithIndex.join(", ");
}

const getExchangeRate = (currency, ratesData) => {
  if (currency === "GHS") return 1;

  const rateObj = ratesData?.find(
    (rate) => rate.from === "GHS" && rate.to === currency
  );
  return rateObj ? rateObj.rate : null;
};

const convertToUSD = (amount, currency, ratesData) => {
  const rate = getExchangeRate(currency, ratesData);
  return rate ? amount / rate : null;
};

const ExpenseDetails = ({ expense, setOpen, refetch }: any) => {
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const { data: ratesData } = useFetchExchageRatessQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "",
    sortOrder: "",
  });
  // Fetch necessary values
  const expenseApprovalLimit = user?.expenseApprovalLimit || 0;
  const currency = expense?.currency;
  const overallTotal = expense?.total_amount || 0;

  // Convert overallTotal to USD
  const overallTotalInGHS = convertToUSD(
    overallTotal,
    currency,
    ratesData?.data
  );

  // Check approval eligibility
  const isEligible =
    overallTotalInGHS !== null && overallTotalInGHS <= expenseApprovalLimit;

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      // setOrder()
      setOpen(false);
    }
  };

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
        }/purchase/expense/fetch-documents?id=${id}`,
        { withCredentials: true }
      );

      const documents = response?.data?.data;

      if (documents && documents.length > 0) {
        const popup = window.open(
          "",
          "DocumentsPopup",
          "width=1000,height=800,scrollbars=yes,resizable=yes"
        );

        if (!popup) {
          Swal.fire({
            title: "Popup Blocked",
            text: "Your browser blocked the document popups. Please allow popups for this site.",
            icon: "warning",
            confirmButtonColor: "#727cf5",
            showConfirmButton: true,
          });
          return;
        }

        popup.document.write(
          "<html><head><title>Documents</title></head><body>"
        );
        popup.document.write("<h1>Available Documents</h1>");
        popup.document.write(
          "<div style='display: flex; flex-direction: column;'>"
        );

        documents.forEach((doc, index) => {
          const { base64, mimeType, name } = doc;

          if (base64) {
            try {
              const base64Data = base64.includes(",")
                ? base64.split(",")[1]
                : base64;
              const sanitizedBase64 = base64Data.replace(
                /[^A-Za-z0-9+/=]/g,
                ""
              );
              const paddedBase64 = sanitizedBase64.padEnd(
                Math.ceil(sanitizedBase64.length / 4) * 4,
                "="
              );

              const byteCharacters = atob(paddedBase64);
              const byteNumbers = Array.from(byteCharacters, (char) =>
                char.charCodeAt(0)
              );
              const byteArray = new Uint8Array(byteNumbers);

              const blob = new Blob([byteArray], {
                type: mimeType || "application/pdf",
              });
              const blobUrl = URL.createObjectURL(blob);

              // Create a div element to display each document as an iframe or embed element
              popup.document.write(`
                <div style="margin-bottom: 20px;">
                  <h3>${name || `Document ${index + 1}`}</h3>
                  <embed src="${blobUrl}" type="${
                mimeType || "application/pdf"
              }" width="800" height="600" />
                </div>
              `);

              // Revoke Blob URL after a while to release memory
              setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
            } catch (error) {
              console.error(`Error opening document ${doc.id}:`, error);
              popup.document.write(`
                <div>
                  <p>Error opening document ${doc.id}</p>
                </div>
              `);
            }
          } else {
            popup.document.write(`
              <div>
                <p>Missing content for document ${doc.id || "unknown"}.</p>
              </div>
            `);
          }
        });

        popup.document.write("</div></body></html>");
        popup.document.close();
      } else {
        Swal.fire({
          title: "No Documents",
          text: "No documents are available for this requisition.",
          icon: "info",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Oops...",
        text: error?.response?.data?.error || "Something went wrong!",
        icon: "error",
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
      console.error("Failed to fetch document content:", error);
    }
  };

  const [
    makeDecision,
    { data: decisionData, isSuccess: decisionMade, error: decisionError },
  ] = useValidateExpenseRequestMutation();

  const handleDecisionMaking = async (validate, order_id) => {
    const result = await Swal.fire({
      title: "Confirm Your Decision",
      text: validate
        ? "You are about to approve this request. This action cannot be undone."
        : "You are about to deny this request. Please provide a note explaining your decision. This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: validate ? "#28a745" : "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: validate ? "Yes, Approve" : "Yes, Deny",
      cancelButtonText: "Cancel",
      ...(validate === false && {
        input: "textarea",
        inputPlaceholder: "Enter your note here...",
        inputValidator: (value) => {
          if (!value) {
            return "Please provide a note before proceeding.";
          }
        },
      }),
    });

    if (result.isConfirmed) {
      const note = result.value || "";

      await makeDecision({
        valid: validate,
        req_id: order_id,
        comments: note,
      });
    }
  };

  useEffect(() => {
    if (decisionMade) {
      const message = `${decisionData?.message}` || "Completed";
      Swal.fire({
        title: message,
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
    if (decisionError) {
      if ("data" in decisionError) {
        const errorData = decisionError as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [decisionMade, decisionError]);

  // console.log("expense", expense);

  const formattedAssets = formatAssets(expense?.fuelDetails?.equipments) || [];

  return (
    <>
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
              Expense Details
            </h1>

            <div className="text-black">
              <h1 className="font-bold">General Details</h1>
              <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                {/* Left Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Expense No:
                    </span>{" "}
                    <span className="bg-amber-50">
                      {expense?.expense_req_no}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Expense Type:
                    </span>{" "}
                    <span className="bg-amber-50">{expense?.type || "-"}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Date:</span>{" "}
                    <span className="">{formatDate(expense.createdAt)}</span>
                  </p>
                  <p className="text-sm" title={expense.comments}>
                    <span className="font-semibold text-black">Comment:</span>{" "}
                    <span className="">{expense?.comments || "-"}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Project Name:
                    </span>{" "}
                    <span className="bg-amber-50">
                      {expense.project_id?.description}
                    </span>
                  </p>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Project Code:
                    </span>{" "}
                    <span className="bg-amber-50">
                      {expense.project_id?.project_code}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Status:
                    </span>{" "}
                    <span className="bg-amber-50">
                      {expense?.status || "-"}
                    </span>
                  </p>

                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Created By:
                    </span>{" "}
                    <span className="">
                      {expense?.created_by &&
                        expense?.created_by?.firstname +
                          " " +
                          expense?.created_by?.lastname}{" "}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Action By:</span>{" "}
                    <span className="">
                      {expense?.validated_by &&
                        expense?.validated_by?.firstname +
                          " " +
                          expense?.validated_by?.lastname}{" "}
                    </span>
                  </p>
                  <p className="text-sm font-bold bg-amber-100">
                    <span className="font-semibold text-black">Currency:</span>{" "}
                    <span className="">{expense?.currency || "-"}</span>
                  </p>
                </div>
              </section>

              <br />

              <h1 className="font-bold flex justify-between">
                Line item(s){" "}
                {expense?.total_amount && (
                  <div className="flex gap-3">
                    Overall Total: {formatNumber(expense?.total_amount)}
                  </div>
                )}
              </h1>

              {expense.type === "Fuel" && expense?.fuelDetails && (
                <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                  {/* Left Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black bg-amber-50">
                        Cost Code Item:
                      </span>{" "}
                      <span className="bg-amber-50 font-extrabold">
                        {expense?.fuelDetails?.cc_id?.code +
                          ". " +
                          expense?.fuelDetails?.cc_id?.description}
                      </span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black bg-amber-50">
                        Amount:
                      </span>{" "}
                      <span className="bg-amber">
                        {formatNumber(expense?.fuelDetails?.amount) || "0.00"}
                      </span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Usage Duration:
                      </span>{" "}
                      <span className="">
                        {expense?.fuelDetails?.expected_hours + " hrs"}
                      </span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black bg-amber-50">
                        Equipments to be Allocated:
                      </span>{" "}
                      <span className="bg-amber-50">
                        <ul>
                          {expense?.fuelDetails &&
                            formattedAssets.map((asset, index) => (
                              <li key={index}>
                                <strong>Code:</strong> {asset.code} |{" "}
                                <strong>Name:</strong> {asset.name}
                              </li>
                            ))}
                        </ul>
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
                        {formatDate2(expense?.fuelDetails?.from)}
                      </span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        End Date of Fuel Usage:
                      </span>{" "}
                      <span className="">
                        {formatDate2(expense?.fuelDetails?.to)}
                      </span>
                    </p>
                    <p className="text-sm flex gap-2">
                      <span className="font-semibold text-black">
                        Attached DOC:
                      </span>{" "}
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                          title="View Document"
                          onClick={() => viewDocument(expense?._id)}
                        >
                          <AiOutlineFilePdf size={14} /> Docs
                        </span>
                      </span>
                    </p>
                  </div>
                </section>
              )}

              {expense.type === "Travel" && expense?.travelDetails && (
                <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                  {/* Left Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black bg-amber-50">
                        Cost Code Item:
                      </span>{" "}
                      <span className="bg-amber-50 font-extrabold">
                        {expense?.travelDetails?.cc_id?.code +
                          ". " +
                          expense?.travelDetails?.cc_id?.description}
                      </span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black bg-amber-50">
                        Amount:
                      </span>{" "}
                      <span className="bg-amber-50 font-extrabold">
                        {formatNumber(expense?.travelDetails?.amount) || "0.00"}
                      </span>
                    </p>

                    <p className="text-sm">
                      <span className="font-semibold text-black bg-amber-50">
                        Justification
                      </span>{" "}
                      <span className="bg-amber">
                        {expense?.travelDetails?.justification}
                      </span>
                    </p>
                    <p className="text-sm flex gap-2">
                      <span className="font-semibold text-black">
                        Attached DOC:
                      </span>{" "}
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                          title="View Document"
                          onClick={() => viewDocument(expense?._id)}
                        >
                          <AiOutlineFilePdf size={14} /> Docs
                        </span>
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
                        {listEmployees(expense?.travelDetails?.individuals)}
                      </span>
                    </p>
                  </div>
                </section>
              )}

              {expense.type === "Petty Cash" &&
                expense?.pettyCashDetails &&
                expense?.pettyCashDetails?.map((item, i) => (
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
                    <div className="space-y-4">
                      <p className="text-sm flex gap-2">
                        <span className="font-semibold text-black">
                          Attached DOC:
                        </span>{" "}
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                            title="View Document"
                            onClick={() => viewDocument(expense?._id)}
                          >
                            <AiOutlineFilePdf size={14} /> Docs
                          </span>
                        </span>
                      </p>
                    </div>
                  </section>
                ))}

              {expense.type === "Job Card" &&
                expense?.jobCardDetails &&
                expense?.jobCardDetails?.map((item, i) => (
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
                          Equipment:
                        </span>{" "}
                        <div>
                          <strong>Code:</strong>{" "}
                          {item?.equipment_id?.asset_code} |{" "}
                          <strong>Name:</strong>{" "}
                          {item?.equipment_id?.asset_name}
                        </div>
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
                      <p className="text-sm flex gap-2">
                        <span className="font-semibold text-black">
                          Attached DOC:
                        </span>{" "}
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                            title="View Document"
                            onClick={() => viewDocument(expense?._id)}
                          >
                            <AiOutlineFilePdf size={14} /> Docs
                          </span>
                        </span>
                      </p>
                    </div>
                  </section>
                ))}

              {expense.type === "Compensation" &&
                expense?.compensationDetails && (
                  <>
                    <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                      {/* Left Column */}
                      <div className="space-y-4">
                        <p className="text-sm">
                          <span className="font-semibold text-black bg-amber-50">
                            Cost Code Item:
                          </span>{" "}
                          <span className="bg-amber-50 font-extrabold">
                            {expense?.compensationDetails?.cc_id?.code +
                              ". " +
                              expense?.compensationDetails?.cc_id?.description}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black bg-amber-50">
                            Compensation Type
                          </span>{" "}
                          <span className="bg-amber-50">
                            {expense?.compensationDetails?.type}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black bg-amber-50">
                            Amount:
                          </span>{" "}
                          <span className="bg-amber-50 font-extrabold">
                            {formatNumber(
                              expense?.compensationDetails?.amount
                            ) || "0.00"}
                          </span>
                        </p>
                      </div>

                      {/* Right Column */}
                      <div className="space-y-4">
                        <p
                          className="text-sm"
                          hidden={
                            !expense?.compensationDetails?.consultant?.name
                          }
                        >
                          <span className="font-semibold text-black bg-amber-50">
                            Recipient:
                          </span>{" "}
                          <span className="bg-amber-50">
                            {expense?.compensationDetails?.consultant?.name}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Description
                          </span>{" "}
                          <span className="bg-amber">
                            {expense?.compensationDetails?.description}
                          </span>
                        </p>
                        <p className="text-sm flex gap-2">
                          <span className="font-semibold text-black">
                            Attached DOC:
                          </span>{" "}
                          <span className="flex items-center justify-center gap-4">
                            <span
                              className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                              title="View Document"
                              onClick={() => viewDocument(expense?._id)}
                            >
                              <AiOutlineFilePdf size={14} /> Docs
                            </span>
                          </span>
                        </p>
                      </div>
                    </section>
                    <section
                      className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
                      hidden={!expense?.compensationDetails?.employee}
                    >
                      {/* Left Column */}
                      <div className="space-y-4">
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Full Name:
                          </span>{" "}
                          <span className="">
                            {expense?.compensationDetails?.employee &&
                              `${expense?.compensationDetails?.employee?.firstname} ${expense?.compensationDetails?.employee?.lastname} ${expense?.compensationDetails?.employee?.other_names}`}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Gender:
                          </span>{" "}
                          <span className="">
                            {expense?.compensationDetails?.employee?.gender}
                          </span>
                        </p>

                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            {expense?.compensationDetails?.employee
                              ?.wage_type == "Clock_in"
                              ? "Hourly Rate:"
                              : "Salary:"}{" "}
                          </span>{" "}
                          <span className="">
                            {
                              expense?.compensationDetails?.employee
                                ?.hourly_rate
                            }
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Account Number:
                          </span>{" "}
                          <span className="">
                            {
                              expense?.compensationDetails?.employee
                                ?.bank_account_number
                            }
                          </span>
                        </p>
                      </div>

                      {/* Right Column */}
                      <div className="space-y-4">
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Date of Birth:
                          </span>{" "}
                          <span className="">
                            {formatDate2(
                              expense?.compensationDetails?.employee
                                ?.date_of_birth
                            )}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Wage Type:
                          </span>{" "}
                          <span className="">
                            {expense?.compensationDetails?.employee?.wage_type}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Bank Account Name:
                          </span>{" "}
                          <span className="">
                            {
                              expense?.compensationDetails?.employee
                                ?.bank_account_name
                            }
                          </span>
                        </p>
                      </div>
                    </section>
                  </>
                )}

              {expense.type === "Other" &&
                expense?.otherDetails?.length > 0 && (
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
                            Unit Price ({expense.currency})
                          </th>
                          <th className="border border-gray-300 px-4 py-2 text-right">
                            Total Price ({expense.currency})
                          </th>
                          <th className="border border-gray-300 px-4 py-2 text-right">
                            Doc
                          </th>
                        </tr>
                      </thead>
                      <tbody className="text-xs">
                        {expense.otherDetails.map((item, index) => (
                          <tr key={index}>
                            <td className="border border-gray-300 px-4 py-2 font-bold">
                              {`(${item?.cc_id?.code}) ${item?.cc_id?.description}`}
                            </td>
                            <td className="border border-gray-300 px-4 py-2">
                              {item?.description}
                            </td>
                            <td className="border border-gray-300 px-4 py-2 text-right">
                              {item?.quantity ?? "-"}
                            </td>
                            <td className="border border-gray-300 px-4 py-2 text-left">
                              {item?.uom ?? "-"}
                            </td>
                            <td className="border border-gray-300 px-4 py-2 text-right">
                              {formatNumber(item?.unit_price) ?? "-"}
                            </td>
                            <td className="border border-gray-300 px-4 py-2 text-right">
                              {formatNumber(item?.amount)}
                            </td>
                            <td className="border border-gray-300 px-2 py-2 text-right">
                              <span className="flex items-center justify-center">
                                <span
                                  className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                                  title="View Document"
                                  onClick={() => viewDocument(expense?._id)}
                                >
                                  <AiOutlineFilePdf size={14} /> Docs
                                </span>
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              <br />

              <span
                className="flex gap-20 justify-center mt-10"
                hidden={!isEligible}
              >
                <button
                  className="border bg-green-600 border-[#4caf50] text-[#fff] hover:text-[white] flex gap-2 items-center py-1 px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer disabled:!bg-green-100 disabled:pointer-events-none"
                  onClick={() => handleDecisionMaking(true, expense?._id)}
                  disabled={expense.status !== "Pending"}
                >
                  <FaThumbsUp size={18} />
                  {"Approve"}
                </button>
                <button
                  className="border bg-red-600 border-red-500 text-[#fff] hover:text-[white] flex gap-2 items-center py-1 px-3 rounded-full hover:bg-red-500 transition-all duration-300 cursor-pointer disabled:!bg-red-100 disabled:pointer-events-none"
                  onClick={() => handleDecisionMaking(false, expense?._id)}
                  disabled={expense.status !== "Pending"}
                >
                  <FaThumbsDown size={18} />
                  {"Deny"}
                </button>
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ExpenseDetails;
