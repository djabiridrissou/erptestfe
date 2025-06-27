import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { MdDownload } from "react-icons/md";
import { useEffect, useState } from "react";
import { Pagination } from "antd";
import { AiOutlineFilePdf, AiOutlineSearch } from "react-icons/ai";
import { SiMinutemailer } from "react-icons/si";
import { BsSendFill } from "react-icons/bs";
import { useSummaryPayReportQuery } from "../../redux/features/reports/summaryPayApi";
import { useEmailPaySlipMutation } from "../../redux/features/reports/emailServiceApi";
import DashboardSummarizedReports from "../../components/DashboardSummarizedReports";
import { exportData, formatNumber } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import axios from "axios";
import { popularCurrencies } from "@/utils/generalData";
import { ChevronDown } from "lucide-react";
import { exportErrorDataToPDF, openPdfFromApi } from "@/utils/payslip.service";

const getCurrentMonth = () => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
  return `${year}-${month}`;
};

const PaySlipReport = () => {
  PageTitle("Payslip Report | Payroll");
  const [accumulationStartMonth, setAccumulationStartMonth] = useState(
    getCurrentMonth()
  );
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("full_name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [forecast, setForecast] = useState("0");
  const [loading, setLoading] = useState(false);

  const [selectedCurrency, setSelectedCurrency] = useState("GHS");
  const [isOpen, setIsOpen] = useState(false);

  const handleCurrencySelect = (currencyCode) => {
    setSelectedCurrency(currencyCode);
    setIsOpen(false);
  };

  const selectedCurrencyData = popularCurrencies.find(
    (curr) => curr.code === selectedCurrency
  );

  // const year1 = localStorage.getItem("year");
  // const pay_month = localStorage.getItem("pay_month");

  let monthYear = selectedMonth.split("-");
  let year = monthYear[0];
  let monthNo = monthYear[1];
  let month = "March";

  if (monthNo == "01") {
    month = "January";
  }
  if (monthNo == "02") {
    month = "February";
  }
  if (monthNo == "03") {
    month = "March";
  }
  if (monthNo == "04") {
    month = "April";
  }
  if (monthNo == "05") {
    month = "May";
  }
  if (monthNo == "06") {
    month = "June";
  }
  if (monthNo == "07") {
    month = "July";
  }
  if (monthNo == "08") {
    month = "August";
  }
  if (monthNo == "09") {
    month = "September";
  }
  if (monthNo == "10") {
    month = "October";
  }
  if (monthNo == "11") {
    month = "November";
  }
  if (monthNo == "12") {
    month = "December";
  }

  const { data: SummaryReportData, isLoading } = useSummaryPayReportQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    month,
    year,
    forecast,
    currency: selectedCurrencyData.code,
  });

  const handleStartDateChange = (e) => {
    const selectedMonth = e.target.value;
    if (selectedMonth <= selectedMonth) {
      setAccumulationStartMonth(selectedMonth);
    } else {
      alert(
        "Accumulation Start Month cannot be greater than Payroll End Month"
      );
    }
  };

  const handleDateChange = (e: any) => {
    setSelectedMonth(e.target.value);
  };

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const [
    sendPayslip,
    {
      data: sentData,
      isLoading: emailsLoading,
      isSuccess: isSendingSuccess,
      error: isSendingError,
    },
  ] = useEmailPaySlipMutation();

  const [
    sendIndividualPayslip,
    {
      data: individualData,
      isSuccess: individualSuccess,
      isLoading: individualLoading,
      error: individualError,
    },
  ] = useEmailPaySlipMutation();

  const handleEmailButtonClick = async () => {
    const result = await Swal.fire({
      title: "Send Payslips",
      text: "Do you want to send payslips to corresponding staffs? Please note that this action may take some time to complete",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#0000cc",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Confirm",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await sendPayslip({
        year: year,
        month: month,
        is_single: 0,
        forecast,
        currency: selectedCurrencyData.code
      });
    }
  };

  //send individual payslips
  const handleIndividualEmailButtonClick = async (employee: any) => {
    const result = await Swal.fire({
      title: "Send Payslip",
      text: `Do you want to send payslips to ${employee?.full_name}?`,
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#0000cc",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Confirm",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await sendIndividualPayslip({
        year: year,
        month: month,
        is_single: 1,
        forecast,
        staff_id: employee?.staff_id,
        currency: selectedCurrencyData.code,
      });
    }
  };

 useEffect(() => {
    if (isSendingSuccess) {
      const emailFailures = sentData?.data || [];
      const smsFailures = sentData?.smsResponse?.failedData || [];
  
      const emailFailureList = emailFailures.length
        ? `<strong>Email Failures (${emailFailures.length}):</strong><ul style="text-align:left;">${emailFailures
            .map(
              (item: any) =>
                `<li>${item.full_name} (${item.employee_number}) – ${item.error_message}</li>`
            )
            .join("")}</ul>`
        : "";
  
      const smsFailureList = smsFailures.length
        ? `<strong>SMS Failures (${smsFailures.length}):</strong><ul style="text-align:left;">${smsFailures
            .map(
              (item: any) =>
                `<li>${item.full_name} (${item.employee_number}) – ${item.error_message}</li>`
            )
            .join("")}</ul>`
        : "";
  
      const hasFailures = emailFailures.length > 0 || smsFailures.length > 0;
  
      Swal.fire({
        title: hasFailures ? "Completed with some issues" : sentData?.message || "Completed",
        html: `${emailFailureList}${smsFailureList}`,
        icon: hasFailures ? "warning" : "success",
        confirmButtonText: "OK",
        showDenyButton: hasFailures,
        denyButtonText: "Download Report",
        denyButtonColor: "#99002E",
        confirmButtonColor: "#727cf5",
      }).then((result) => {
        if (result.isDenied) {
          exportErrorDataToPDF(emailFailures, smsFailures);
        }
      });
    }
  
    if (isSendingError) {
      if ("data" in isSendingError) {
        const errorData = isSendingError as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSendingSuccess, isSendingError]);
  
// ========================================


  useEffect(() => {
    if (individualSuccess) {
      const emailFailures = individualData?.data || [];
      const smsFailures = individualData?.smsResponse?.failedData || [];
  
      const emailFailureList = emailFailures.length
        ? `<strong>Email Failures (${emailFailures.length}):</strong><ul style="text-align:left;">${emailFailures
            .map(
              (item: any) =>
                `<li>${item.full_name} (${item.employee_number}) – ${item.error_message}</li>`
            )
            .join("")}</ul>`
        : "";
  
      const smsFailureList = smsFailures.length
        ? `<strong>SMS Failures (${smsFailures.length}):</strong><ul style="text-align:left;">${smsFailures
            .map(
              (item: any) =>
                `<li>${item.full_name} (${item.employee_number}) – ${item.error_message}</li>`
            )
            .join("")}</ul>`
        : "";
  
      const hasFailures = emailFailures.length > 0 || smsFailures.length > 0;
  
      Swal.fire({
        title: hasFailures ? "Completed with some issues" : sentData?.message || "Completed",
        html: `${emailFailureList}${smsFailureList}`,
        icon: hasFailures ? "warning" : "success",
        confirmButtonText: "OK",
        showDenyButton: hasFailures,
        denyButtonText: "Download Report",
        denyButtonColor: "#99002E",
        confirmButtonColor: "#727cf5",
      }).then((result) => {
        if (result.isDenied) {
          exportErrorDataToPDF(emailFailures, smsFailures); 
        }
      });
    }
  
    if (individualError) {
      if ("data" in individualError) {
        const errorData = individualError as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [individualSuccess, individualError]);
  

  const handleSort = (field: any) => {
    if (field === sortField) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };



  const handleViewPaySlip = async (employee: any) => {
    const url = `${import.meta.env.VITE_PUBLIC_SERVER_URI}/reports/view-pay-slip-pdf`;
    const params = {
      month: month,
      year: year,
      forecast,
      staff_id: employee?.staff_id,
      startDate: `${accumulationStartMonth.split("-")[1]}/${accumulationStartMonth.split("-")[0]}`,
      endDate: `${monthNo}/${year}`,
      currency: selectedCurrencyData.code,
    };
    await openPdfFromApi(url, params, "single pay slip");
  };
  

  // const handleViewPaySlip = async (employee: any) => {
  //   try {
  //     const response = await axios.get(
  //       `${import.meta.env.VITE_PUBLIC_SERVER_URI}/reports/view-pay-slip-pdf`,
  //       {
  //         params: {
  //           month: month,
  //           year: year,
  //           forecast,
  //           staff_id: employee?.staff_id,
  //           startDate: `${accumulationStartMonth.split("-")[1]}/${
  //             accumulationStartMonth.split("-")[0]
  //           }`,
  //           endDate: `${monthNo}/${year}`,
  //           currency: selectedCurrencyData.code
  //         },
  //         withCredentials: true,
  //       }
  //     );

  //     const fileBase64 = response?.data?.file;

  //     if (fileBase64) {
  //       // Convert base64 string to binary data
  //       const byteCharacters = atob(fileBase64.split(",")[1]); // Strip the data URL part
  //       const byteNumbers = new Array(byteCharacters.length);
  //       for (let i = 0; i < byteCharacters.length; i++) {
  //         byteNumbers[i] = byteCharacters.charCodeAt(i);
  //       }
  //       const byteArray = new Uint8Array(byteNumbers);

  //       // Create a Blob from the binary data
  //       const blob = new Blob([byteArray], { type: "application/pdf" });

  //       // Create a URL for the Blob and open it in a new tab
  //       const blobUrl = URL.createObjectURL(blob);
  //       // window.open(blobUrl, "_blank");
  //       window.open(
  //         blobUrl,
  //         "PaySlipPopup",
  //         "width=800,height=900,scrollbars=yes,resizable=yes"
  //       );
  //     } else {
  //       alert("Pay slip not available");
  //     }
  //   } catch (error) {
  //     Swal.fire({
  //       title: "Oops...",
  //       text: error?.response?.data?.error
  //         ? error?.response?.data?.error
  //         : "Something went wrong!",
  //       icon: "error",
  //       confirmButtonColor: "#727cf5",
  //       showConfirmButton: true,
  //     });
  //     console.error("Failed to fetch pay slip:", error);
  //   }
  // };




  
  const handleViewAllPaySlips = async (employee: any) => {
    setLoading(true); // Show loader
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_PUBLIC_SERVER_URI}/reports//bulk-payslip`,
        {
          params: {
            month: month,
            year: year,
            forecast,
            startDate: `${accumulationStartMonth.split("-")[1]}/${
              accumulationStartMonth.split("-")[0]
            }`,
            endDate: `${monthNo}/${year}`,
            currency: selectedCurrencyData.code
          },
          withCredentials: true,
        }
      );

      const fileBase64 = response?.data?.file;

      if (fileBase64) {
        // Convert base64 string to binary data
        const byteCharacters = atob(fileBase64.split(",")[1]); // Strip the data URL part
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);

        // Create a Blob from the binary data
        const blob = new Blob([byteArray], { type: "application/pdf" });

        // Create a URL for the Blob and open it in a new tab
        const blobUrl = URL.createObjectURL(blob);
        // window.open(blobUrl, "_blank");
        window.open(
          blobUrl,
          "PaySlipPopup",
          "width=800,height=900,scrollbars=yes,resizable=yes"
        );
      } else {
        alert("Pay slip not available");
      }
    } catch (error) {
      Swal.fire({
        title: "Oops...",
        text: error?.response?.data?.error
          ? error?.response?.data?.error
          : "Something went wrong!",
        icon: "error",
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
      console.error("Failed to fetch pay slip:", error);
    } finally {
      setLoading(false); // Hide loader
    }
  };

  if (individualLoading || emailsLoading || loading) {
    return (
      <div className="email_loader-overlay">
        <div className="email_loader">
          <div className="email_spinner"></div>
          <p>Please Wait...</p>
        </div>
      </div>
    );
  }

  // if (isLoading) {
  //   return <Loader />;
  // }

  return (
    <>
      <div className="pt-4 px-2">
        <div className="flex justify-between">
          <h1 className="text-[18px] mb-3 font-medium">Payslip Report</h1>

          <div className="flex gap-2 items-center">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Report Currency
            </label>
            <div className="relative">
              <button
                type="button"
                className="relative w-full bg-white border border-gray-300 rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm hover:border-gray-400 transition-colors"
                onClick={() => setIsOpen(!isOpen)}
              >
                <span className="flex items-center">
                  <span className="font-medium text-gray-900 mr-2">
                    {selectedCurrencyData?.symbol}
                  </span>
                  <span className="block truncate">
                    {selectedCurrencyData?.code} - {selectedCurrencyData?.name}
                  </span>
                </span>
                <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                  <ChevronDown
                    className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </button>

              {isOpen && (
                <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                  {popularCurrencies.map((currency) => (
                    <div
                      key={currency.code}
                      className={`cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-blue-50 ${
                        selectedCurrency === currency.code
                          ? "bg-blue-50 text-blue-900"
                          : "text-gray-900"
                      }`}
                      onClick={() => handleCurrencySelect(currency.code)}
                    >
                      <div className="flex items-center">
                        <span className="font-medium mr-2 text-gray-600">
                          {currency.symbol}
                        </span>
                        <span className="block truncate">
                          {currency.code} - {currency.name}
                        </span>
                      </div>
                      {selectedCurrency === currency.code && (
                        <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                          <svg
                            className="h-4 w-4 text-blue-600"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <DashboardSummarizedReports
          year={year}
          pay_month={month}
          currency={selectedCurrencyData.code}
        />
        <br />
        <div className="flex justify-between items-center w-full p-4 bg-white rounded-md">
          <div className="flex gap-8">
            <div className="flex flex-col gap-1">
              <span className="max-md:hidden">Accumulation Start Month:</span>
              <input
                type="month"
                id="accumulation-start-month"
                className={`${styles.period_date_input}`}
                value={accumulationStartMonth}
                onChange={handleStartDateChange}
              />
            </div>
            <div className="flex flex-col  gap-1">
              <span className="max-md:hidden text-green-600">
                Payroll End Month:
              </span>
              <input
                type="month"
                id="month"
                className={`${styles.period_date_input}`}
                value={selectedMonth}
                onChange={handleDateChange}
              />
            </div>
          </div>
          <div className="flex gap-x-4">
            <button
              className={styles.export_btn}
              title="Export"
              onClick={() => handleViewAllPaySlips({})}
            >
              <AiOutlineFilePdf size={18} />
              <span className="max-md:hidden flex">View All Payslips</span>
            </button>
            <button
              className={styles.export_btn}
              title="Export"
              onClick={() =>
                exportData(
                  `reports/export-bank-summary?forecast=${forecast}&year=${year}&month=${month}&currency=${selectedCurrencyData.code}`,
                  `Payslip_report_${month}_${year}_${selectedCurrencyData.code}`
                )
              }
            >
              <MdDownload size={18} />
              <span className="max-md:hidden flex">Export Excel</span>
            </button>
            <button
              className={styles.export_btn}
              onClick={handleEmailButtonClick}
            >
              <SiMinutemailer size={18} />
              <span className="max-md:hidden flex">Email Payslips</span>
            </button>
            <hr />
          </div>
        </div>
        <div>
          <div className="bg-white p-4">
            <div className="flex justify-between mb-2">
              <div className="flex gap-1 items-center">
                <span className="max-md:hidden">Show</span>
                <select
                  name="limit"
                  id="limit"
                  value={limit}
                  onChange={(e) => setLimit(parseInt(e.target.value))}
                  className={`text-[14px] px-[1rem] py-[0.2rem] border border-gray-400 rounded-[0.25rem] shadow-md placeholder-[#8391a2] focus:ring-[0.3px] focus:ring-gray-300 focus:border-gray-500`}
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <span className="max-md:hidden">entries</span>
              </div>
              <div className="flex relative w-[25%] max-md:w-[55%]">
                <input
                  type="text"
                  name="search"
                  id="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoFocus
                  placeholder="Search..."
                  className={`w-full text-[14px] px-[0.75rem] border border-gray-400 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.2px] focus:ring-gray-300 focus:border-gray-400`}
                />
                <AiOutlineSearch
                  size={18}
                  className="absolute right-2 top-[7px]  text-gray-400"
                />
              </div>
            </div>
            <div className="table-wrapper max-h-[50vh] overflow-y-auto overflow-x-auto bg-white rounded-sm shadow-sm">
              <table className="table-auto w-full bg-white overflow-x-auto">
                <thead className="sticky -top-1 text-[14.4px] z-[9] bg-slate-100">
                  <tr className="">
                    <th className={`min-w-[50px]`}>No</th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("staff_id")}
                      >
                        <span>Staff ID</span>
                        {sortField === "staff_id" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("full_name")}
                      >
                        <span>Full Name</span>
                        {sortField === "full_name" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    {/* Repeat the same structure for other headers */}
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("grade")}
                      >
                        <span>Rank</span>
                        {sortField === "grade" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} `}
                        onClick={() => handleSort("ghana_card_number")}
                      >
                        <span>Ghana Card No</span>
                        {sortField === "ghana_card_number" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("department")}
                      >
                        <span>Department</span>
                        {sortField === "department" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("unit")}
                      >
                        <span>Unit</span>
                        {sortField === "unit" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("pay_month")}
                      >
                        <span>Pay Period</span>
                        {sortField === "pay_month" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("default_salary")}
                      >
                        <span>Default Basic</span>
                        {sortField === "default_salary" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("hours_worked")}
                      >
                        <span>Hours Worked</span>
                        {sortField === "hours_worked" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("basic_salary")}
                      >
                        <span>Basic Salary</span>
                        {sortField === "basic_salary" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("overtime_amount")}
                      >
                        <span>Overtime Amount</span>
                        {sortField === "overtime_amount" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("total_allowances")}
                      >
                        <span>Allowances</span>
                        {sortField === "total_allowances" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("bonus_amount")}
                      >
                        <span>Bonus</span>
                        {sortField === "bonus_amount" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("total_earnings")}
                      >
                        <span>Gross Salary</span>
                        {sortField === "total_earnings" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() =>
                          handleSort("employee_ssnit_contribution")
                        }
                      >
                        <span>Tier 2 (5%)</span>
                        {sortField === "employee_ssnit_contribution" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("tier_3")}
                      >
                        <span>Tier 3</span>
                        {sortField === "tier_3" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("total_exemptions")}
                      >
                        <span>Total Exemptions</span>
                        {sortField === "total_exemptions" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("welfare")}
                      >
                        <span>Welfare</span>
                        {sortField === "welfare" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("other_deductions")}
                      >
                        <span>Other Deductions</span>
                        {sortField === "other_deductions" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("total_reliefs")}
                      >
                        <span>Total Reliefs</span>
                        {sortField === "total_reliefs" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("taxable_income")}
                      >
                        <span>Taxable Income</span>
                        {sortField === "taxable_income" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("income_tax")}
                      >
                        <span>PAYE</span>
                        {sortField === "income_tax" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("total_deductions")}
                      >
                        <span>Total Deductions</span>
                        {sortField === "total_deductions" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("net_amount")}
                      >
                        <span>Net Salary</span>
                        {sortField === "net_amount" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span className={`${styles.sort_span} justify-center`}>
                        Actions
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {SummaryReportData && SummaryReportData?.data?.length > 0 ? (
                    SummaryReportData.data.map((employee: any, index: any) => (
                      <tr
                        key={index}
                        className={index % 2 === 0 ? "bg-white" : "bg-slate-50"}
                      >
                        <td className="text-center p-[10px]">
                          {(page - 1) * limit + index + 1}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.staff_id}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.full_name}
                        </td>
                        <td className={`${styles.td} border truncate-25`}>
                          {employee.grade}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee?.ghana_card_number}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.department}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.unit}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.pay_month} {employee.year}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee.default_salary) || "0.00"}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.hours_worked}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.basic_salary) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.overtime_amount) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee.total_allowances) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.bonus_amount) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee.total_earnings) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee.employee_ssnit_contribution) ||
                            "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee.tier_3) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.total_exemptions) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee.welfare) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.welfare) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee.total_reliefs) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee.taxable_income) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee.income_tax) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee.total_deductions) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee.net_amount) || "0.00"}
                        </td>
                        <td className="text-center p-[10px] border">
                          <span className="flex items-center justify-center gap-4">
                            <span
                              className="border border-[#39afd1] text-[#39afd1] hover:text-[white] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#39afd1] transition-all duration-300 cursor-pointer"
                              title="Send Payslip"
                              onClick={() =>
                                handleIndividualEmailButtonClick(employee)
                              }
                            >
                              <BsSendFill size={14} />
                            </span>
                            {/* New icon for viewing the payslip */}
                            <span
                              className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                              title="View Pay Slip"
                              onClick={() => handleViewPaySlip(employee)}
                            >
                              <AiOutlineFilePdf size={14} />
                            </span>
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="border-y text-center py-2" colSpan={12}>
                        <span className="text-red-500 font-extrabold">
                          No data
                        </span>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex  mt-4 justify-end">
              <Pagination
                current={page}
                pageSize={limit}
                total={SummaryReportData && SummaryReportData.totalCount}
                onChange={handleChangePage}
                showSizeChanger={false}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PaySlipReport;
