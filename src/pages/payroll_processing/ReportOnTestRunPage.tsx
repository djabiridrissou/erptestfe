import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { MdDownload } from "react-icons/md";
import { useEffect, useState } from "react";
import { Pagination } from "antd";
import {
  AiFillDelete,
  AiOutlineFilePdf,
  AiOutlineSearch,
} from "react-icons/ai";
import { SiMinutemailer } from "react-icons/si";
import { BsSendFill } from "react-icons/bs";
import { useSummaryPayReportQuery } from "../../redux/features/reports/summaryPayApi";
import { useEmailPaySlipMutation } from "../../redux/features/reports/emailServiceApi";
import {
  capitalizeFirstLetter,
  exportData,
  formatNumber,
} from "../../utils/helperFunction";
import Swal from "sweetalert2";
import axios from "axios";
import { exportErrorDataToExcel, exportErrorDataToPDF } from "@/utils/payslip.service";

const monthNameToNumber = {
  January: "01",
  February: "02",
  March: "03",
  April: "04",
  May: "05",
  June: "06",
  July: "07",
  August: "08",
  September: "09",
  October: "10",
  November: "11",
  December: "12",
};

const ReportOnTestRunPage = ({currency}) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("full_name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [forecast, setForecast] = useState("1");
  const [loading, setLoading] = useState(false);

  const year1 = localStorage.getItem("year");
  const pay_month = localStorage.getItem("pay_month");

  const { data: SummaryReportData } = useSummaryPayReportQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    month: pay_month,
    year: year1,
    forecast,
    currency,
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const [
    sendPayslip,
    {
      data: sentData,
      isSuccess: isSendingSuccess,
      isLoading: emailsLoading,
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
        year: year1,
        month: pay_month,
        is_single: 0,
        forecast,
        currency: currency,
      });
    }
  };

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
        year: year1,
        month: pay_month,
        is_single: 1,
        forecast,
        staff_id: employee?.staff_id,
        currency: currency,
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

  // const handleViewPaySlip = async (employee: any) => {
  //   try {
  //     const response = await axios.get(
  //       `${import.meta.env.VITE_PUBLIC_SERVER_URI}/reports/view-pay-slip-pdf`,
  //       {
  //         params: {
  //           month: pay_month,
  //           year: year1,
  //           forecast,
  //           staff_id: employee?.staff_id,
  //         },
  //         withCredentials: true,
  //       }
  //     );

  //     // Open the document in a pop-up window
  //     const documentUrl = response?.data?.document_url;
  //     if (documentUrl) {
  //       window.open(
  //         documentUrl,
  //         "PaySlipPopup",
  //         "width=800,height=600,scrollbars=yes,resizable=yes"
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

  // const handleViewPaySlip = async (employee: any) => {
  //   try {
  //     const response = await axios.get(
  //       `${import.meta.env.VITE_PUBLIC_SERVER_URI}/reports/view-pay-slip-pdf`,
  //       {
  //         params: {
  //           month: pay_month,
  //           year: year1,
  //           forecast,
  //           staff_id: employee?.staff_id,
  //         },
  //         withCredentials: true,
  //       }
  //     );

  //     // Open the document in a new tab
  //     const file = response?.data?.file;
  //     if (file) {
  //       // Open the PDF file in a new tab
  //       const newTab = window.open(file, "_blank");

  //       // If the tab was successfully opened, reload it after a short delay
  //       if (newTab) {
  //         setTimeout(() => {
  //           newTab.location.reload(); // Force the tab to reload after opening
  //         }, 500); // Adjust delay as needed
  //       }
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

  const handleViewPaySlip = async (employee: any) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_PUBLIC_SERVER_URI}/reports/view-pay-slip-pdf`,
        {
          params: {
            month: pay_month,
            year: year1,
            forecast,
            staff_id: employee?.staff_id,
            currency,
            startDate: `${monthNameToNumber[pay_month]}/${year1}`,
            endDate: `${monthNameToNumber[pay_month]}/${year1}`,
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
          "width=800,height=600,scrollbars=yes,resizable=yes"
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
    }
  };

  const handleViewAllPaySlips = async (employee: any) => {
    setLoading(true); // Show loader
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_PUBLIC_SERVER_URI}/reports//bulk-payslip`,
        {
          params: {
            month: pay_month,
            year: year1,
            forecast,
            startDate: `${monthNameToNumber[pay_month]}/${year1}`,
            endDate: `${monthNameToNumber[pay_month]}/${year1}`,
            currency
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

  return (
    <>
      <div className="mx-2 p-2 bg-white rounded-md">
        <div className="flex justify-between w-full p-4">
          <h1 className="text-[15px] font-medium">
            Summary Pay Report | {pay_month + " " + year1}
          </h1>
          <div className="flex gap-x-4">
            
            <button
              className={styles.export_btn}
              title="Export"
              onClick={() => handleViewAllPaySlips("")}
            >
              <AiOutlineFilePdf size={18} />
              <span className="max-md:hidden flex">View All Payslips</span>
            </button>
            <button
              className={styles.export_btn}
              title="Export"
              onClick={() =>
                exportData(
                  `reports/export-bank-summary?forecast=${forecast}&year=${year1}&month=${pay_month}&currency=${currency}`,
                  `Summary_pay_report_${pay_month}_${year1}_${currency}`
                )
              }
            >
              <MdDownload size={18} />
              <span className="max-md:hidden flex">Export</span>
            </button>
            <button
              className={styles.export_btn}
              onClick={handleEmailButtonClick}
              title="Email Payslips"
            >
              <SiMinutemailer size={18} />
              <span className="max-md:hidden flex">Email Payslips</span>
            </button>
          </div>
        </div>
        <div>
          <div className="p-4">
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
              <div className="flex relative w-[22%] max-md:w-[55%]">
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
            <div className="table-wrapper !max-h-[40vh] overflow-y-auto overflow-x-auto bg-white rounded-sm shadow-sm">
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
                        onClick={() => handleSort("entity")}
                      >
                        <span>Entity</span>
                        {sortField === "entity" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th} hidden`}>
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
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("days_present")}
                      >
                        <span>Days Present</span>
                        {sortField === "days_present" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("hourly_rate")}
                      >
                        <span>Hourly Rate</span>
                        {sortField === "hourly_rate" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("hours_worked")}
                      >
                        <span>Hrs Worked (Inc. Leave)</span>
                        {sortField === "hours_worked" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("overtime_hours_worked")}
                      >
                        <span>Overtime Hrs</span>
                        {sortField === "overtime_hours_worked" &&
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
                        <span>SSF</span>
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
                <tbody className={`text-sm ${forecast === "0" && "hidden"}`}>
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
                        <td className="text-center border">
                          {employee?.entity}
                        </td>
                        <td className="text-center border hidden">
                          {employee.unit}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee?.pay_month &&
                            capitalizeFirstLetter(employee?.pay_month)}{" "}
                          {employee?.year}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.days_present ?? "-"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.hourly_rate) || "0.00"}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.hours_worked}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee?.overtime_hours_worked?.toLocaleString()}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.basic_salary) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.overtime_amount) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.total_allowances) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.bonus_amount) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.total_earnings) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(
                            employee?.employee_ssnit_contribution
                          ) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.tier_3) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.total_exemptions) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.welfare) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.other_deductions) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.total_reliefs) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.taxable_income) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.income_tax) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.total_deductions) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.net_amount) || "0.00"}
                        </td>

                        <td className="text-center p-[10px] border">
                          <span className="flex items-center justify-center gap-4">
                            <span
                              className=" border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] hidden justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                              title="Delete"
                              // onClick={() => handleDeleteButtonClick(employee)}
                            >
                              <AiFillDelete size={14} />
                            </span>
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

export default ReportOnTestRunPage;
