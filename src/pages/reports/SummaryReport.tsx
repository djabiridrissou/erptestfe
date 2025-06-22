import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { MdDownload } from "react-icons/md";
import { useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import { useSummaryReportQuery } from "../../redux/features/reports/summaryApi";
import { useReportsDashboardDataQuery } from "../../redux/features/dashboard/dashboardApi";
import Loader from "../../components/Loader";
import {
  capitalizeFirstLetter,
  exportData,
  formatNumber,
} from "../../utils/helperFunction";
import DashboardSummarizedReports from "../../components/DashboardSummarizedReports";
import { popularCurrencies } from "@/utils/generalData";
import { ChevronDown } from "lucide-react";

const getCurrentMonth = () => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
  return `${year}-${month}`;
};

const SummaryReport = () => {
  PageTitle("Summary Report | Payroll");

  const year1 = localStorage.getItem("year");
  const pay_month = localStorage.getItem("pay_month");

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [forecast, setForecast] = useState("0");

  const [selectedCurrency, setSelectedCurrency] = useState("GHS");
  const [isOpen, setIsOpen] = useState(false);

  const handleCurrencySelect = (currencyCode) => {
    setSelectedCurrency(currencyCode);
    setIsOpen(false);
  };

  const selectedCurrencyData = popularCurrencies.find(
    (curr) => curr.code === selectedCurrency
  );

  // const { data: reportsData, isLoading: reportLoading } =
  //   useReportsDashboardDataQuery({
  //     year: year1,
  //     pay_month,
  //   });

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

  const { data: SummaryReportData } = useSummaryReportQuery({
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

  const handleDateChange = (e: any) => {
    setSelectedMonth(e.target.value);
  };

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleSort = (field: any) => {
    if (field === sortField) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // if (reportLoading) {
  //   return <Loader />;
  // }

  return (
    <>
      <div className="pt-4 px-2">
        <div className="flex justify-between">
          <h1 className="text-[18px] mb-3 font-medium">Summary Report</h1>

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
          <div className="flex items-center gap-1">
            <span className="max-md:hidden">Period: </span>
            <input
              type="month"
              id="month"
              className={`${styles.period_date_input}`}
              value={selectedMonth}
              onChange={handleDateChange}
            />
          </div>
          <div>
            <button
              className={styles.export_btn}
              title="Export"
              onClick={() =>
                exportData(
                  `reports/export-summary?forecast=${forecast}&year=${year}&month=${month}&currency=${selectedCurrencyData.code}`,
                  `Summary_report_${month}_${year}_${selectedCurrencyData.code}`
                )
              }
            >
              <MdDownload size={18} />
              <span className="max-md:hidden flex">Export</span>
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
                    <th className="min-w-[50px]">No</th>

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
                        onClick={() => handleSort("number_of_employees")}
                      >
                        <span>Number of Employees</span>
                        {sortField === "number_of_employees" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("summerized_total_earnings")}
                      >
                        <span>Total Gross</span>
                        {sortField === "summerized_total_earnings" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() =>
                          handleSort("summerized_total_allowances")
                        }
                      >
                        <span>Total Allowances</span>
                        {sortField === "summerized_total_allowances" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() =>
                          handleSort("summerized_total_deductions")
                        }
                      >
                        <span>Total Deductions</span>
                        {sortField === "summerized_total_deductions" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() =>
                          handleSort("summerized_total_ssnit_employer")
                        }
                      >
                        <span>Total Tier 1 (13.5%)</span>
                        {sortField === "summerized_total_ssnit_employer" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() =>
                          handleSort("summerized_total_ssnit_employee")
                        }
                      >
                        <span>Total Tier 2 (5%)</span>
                        {sortField === "summerized_total_ssnit_employee" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("summerized_total_tier3")}
                      >
                        <span>Total Tier 3</span>
                        {sortField === "summerized_total_tier3" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("summerized_total_reliefs")}
                      >
                        <span>Total Reliefs</span>
                        {sortField === "summerized_total_reliefs" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("summerized_total_welfare")}
                      >
                        <span>Total Welfare</span>
                        {sortField === "summerized_total_welfare" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("summerized_total_paye")}
                      >
                        <span>Total PAYE</span>
                        {sortField === "summerized_total_paye" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("summerized_net_amount")}
                      >
                        <span>Total Net</span>
                        {sortField === "summerized_net_amount" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {SummaryReportData && SummaryReportData.length !== null ? (
                    SummaryReportData.data.map((employee: any, index: any) => (
                      <tr
                        key={index}
                        className={index % 2 === 0 ? "bg-white" : "bg-slate-50"}
                      >
                        <td className="text-center p-[10px]">
                          {(page - 1) * limit + index + 1}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee?.pay_month &&
                            capitalizeFirstLetter(employee?.pay_month)}{" "}
                          {employee?.year}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.number_of_employees}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.summerized_total_earnings) ||
                            "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(
                            employee?.summerized_total_allowances
                          ) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(
                            employee?.summerized_total_deductions
                          ) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(
                            employee?.summerized_total_ssnit_employer
                          ) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(
                            employee?.summerized_total_ssnit_employee
                          ) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.summerized_total_tier3) ||
                            "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.summerized_total_reliefs) ||
                            "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.summerized_total_welfare) ||
                            "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.summerized_total_paye) ||
                            "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.summerized_net_amount) ||
                            "0.00"}
                        </td>

                        {/* <td className="text-center p-[10px]">
                          <span className="flex items-center justify-center gap-4">
                            <span
                              className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                              title="Edit"
                              // onClick={() => handleEditPopUp(employee)}
                            >
                              <FaEdit size={14} className="" />
                            </span>
                            <span
                              className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                              title="Delete"
                              // onClick={() => handleDeleteButtonClick(employee)}
                            >
                              <AiFillDelete size={14} />
                            </span>
                          </span>
                        </td> */}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="border-y text-center py-2" colSpan={12}>
                        <span className="text-red-500 font-extrabold">
                          No results found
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
                pageSize={1}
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

export default SummaryReport;
