import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { MdDownload } from "react-icons/md";
import { useState } from "react";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import { useSummaryPayReportQuery } from "../../redux/features/reports/summaryPayApi";
import { exportData, formatNumber } from "../../utils/helperFunction";
import DashboardSummarizedReports from "../../components/DashboardSummarizedReports";
import { popularCurrencies } from "@/utils/generalData";
import { ChevronDown } from "lucide-react";

const getCurrentMonth = () => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
  return `${year}-${month}`;
};

const SummaryPayReport = () => {
  PageTitle("Summary Pay Report | Payroll");
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("full_name");
  const [sortOrder, setSortOrder] = useState("asc");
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

  const { data: SummaryReportData } = useSummaryPayReportQuery({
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

  return (
    <>
      <div className="pt-4 px-2">
        <div className="flex justify-between">
          <h1 className="text-[18px] mb-3 font-medium">Summary Pay Report</h1>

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
                  `reports/export-bank-summary?forecast=${forecast}&year=${year}&month=${month}&currency=${selectedCurrencyData.code}`,
                  `Summary_pay_report_${month}_${year}_${selectedCurrencyData.code}`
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
              <table className="table-auto w-full bg-white ">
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
                        <td className="text-center border">
                          {employee.entity}
                        </td>
                        <td className="text-center border hidden">
                          {employee.unit}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.pay_month} {employee.year}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.hourly_rate) || "0.00"}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.hours_worked?.toLocaleString()}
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

export default SummaryPayReport;
