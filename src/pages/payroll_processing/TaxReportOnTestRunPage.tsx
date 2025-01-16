import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { MdDownload } from "react-icons/md";
import { useState } from "react";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import { useTaxReportQuery } from "../../redux/features/reports/taxReportApi";
import Loader from "../../components/Loader";
import {
  capitalizeFirstLetter,
  exportData,
  formatNumber,
} from "../../utils/helperFunction";

const TaxReportOnTestRunPage = () => {
  PageTitle("Tax Report | Payroll");

  const year1 = localStorage.getItem("year");
  const pay_month = localStorage.getItem("pay_month");
  // const forecast = localStorage.getItem("forecast");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("full_name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [forecast, setForecast] = useState("1");

  const { data: taxReportData, isLoading: reportLoading } = useTaxReportQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    month: pay_month,
    year: year1,
    forecast,
  });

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
      <div className="mx-2 p-2 bg-white rounded-md">
        <div className="flex justify-between w-full p-4">
          <h1 className="text-[15px] font-medium">
            Tax (PAYE) Report | {pay_month + " " + year1}
          </h1>
          <div>
            <button
              className="flex items-center justify-center bg-[#39afd1] text-white py-[7.2px] px-[14.4px] max-md:px-[10px] shadow-md rounded-sm focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] transition-all duration-300"
              onClick={() =>
                exportData(
                  `reports/export-tax?forecast=${forecast}&year=${year1}&month=${pay_month}`,
                  `Tax_report_${pay_month}_${year1}`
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
            <div className="table-wrapper max-h-[40vh] overflow-y-auto overflow-x-auto bg-white rounded-sm shadow-sm">
              <table className="table-auto w-full bg-white onverflow-x-auto">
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
                        onClick={() => handleSort("employment_type")}
                      >
                        <span>Employment type</span>
                        {sortField === "employment_type" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>

                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("residency")}
                      >
                        <span>Residency</span>
                        {sortField === "residency" &&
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
                        onClick={() => handleSort("basic_salary")}
                      >
                        <span>Overtime</span>
                        {sortField === "basic_salary" &&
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
                        <span>PAYE(Income tax)</span>
                        {sortField === "income_tax" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("bonus_tax")}
                      >
                        <span>Bonus tax</span>
                        {sortField === "bonus_tax" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("overtime_tax")}
                      >
                        <span>Overtime tax</span>
                        {sortField === "overtime_tax" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                    <th className={`${styles.wide_tb_th}`}>
                      <span
                        className={`${styles.sort_span} justify-end`}
                        onClick={() => handleSort("casual_worker_tax")}
                      >
                        <span>Casual worker tax</span>
                        {sortField === "casual_worker_tax" &&
                          (sortOrder === "asc" ? "↑" : "↓")}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {taxReportData && taxReportData?.data?.length > 0 ? (
                    taxReportData.data.map((employee: any, index: any) => (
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
                        <td className={`${styles.td} border`}>
                          {employee?.ghana_card_number}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.employment_type}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee.residency}
                        </td>
                        <td className={`${styles.td} border`}>
                          {employee?.pay_month &&
                            capitalizeFirstLetter(employee?.pay_month)}{" "}
                          {employee?.year}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.basic_salary) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.bonus_amount) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.overtime_amount) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.total_allowances) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.total_earnings) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.taxable_income) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.income_tax) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.bonus_tax) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.overtime_tax) || "0.00"}
                        </td>
                        <td className="text-right border">
                          {formatNumber(employee?.casual_worker_tax) || "0.00"}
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
                total={taxReportData && taxReportData.totalCount}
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

export default TaxReportOnTestRunPage;
