import { AiOutlineSearch } from "react-icons/ai";
import { Pagination, Select } from "antd";
import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { exportData2, formatDate4 } from "../../utils/helperFunction";
import ReceiveItem from "./ExpenseReceiveItem";
import { useFetchReceivingLogQuery } from "../../redux/features/inventory/receive";
import ReceivedDetails from "./ExpenseReceivedDetails";
import { MdDownload } from "react-icons/md";
import { useFetchExpensReceivingLogQuery } from "@/redux/features/p2p/expense-receiving";
import { useFetchSuppliersQuery } from "@/redux/features/finance/suppliers";
const { Option } = Select;

const ExpenseReceiving = () => {
  PageTitle("Expense Receiving Logs | P2P");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [view, setView] = useState(false);
  const [add, setAdd] = useState(false);
  const [gr, setGr] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [supplier_id, setSupplier_id] = useState<any>("");

  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const handleViewDetails = async (item) => {
    setView(true);
    setGr(item);
  };

  const { data: receivingLogData, refetch } = useFetchExpensReceivingLogQuery({
    page,
    limit,
    searchTerm,
    sortField: "createdAt",
    sortOrder: "desc",
    po_id: "",
    created_by: "",
    startDate,
    endDate,
    supplier_id: supplier_id ? supplier_id._id : "",
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  // Handle date changes
  const handleStartDateChange = (e) => {
    const selectedDate = e.target.value;
    setStartDate(selectedDate);

    // Ensure end date is not before start date
    if (endDate && selectedDate > endDate) {
      setEndDate("");
    }
  };

  const handleEndDateChange = (e) => {
    const selectedDate = e.target.value;
    setEndDate(selectedDate);
  };

  return (
    <>
      {add && <ReceiveItem setOpen={setAdd} refetch={refetch} />}

      {view && <ReceivedDetails setOpen={setView} gr={gr} />}

      <h1 className="text-black font-bold px-4 mt-2 text-base uppercase">
        Expense Receiving Logs
      </h1>

      <div className="bg-white mt-5 p-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Left Section - Show entries */}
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

            {/* Center Section - Date & Supplier Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Start Date */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="start-date"
                  className="text-sm font-medium text-gray-700"
                >
                  Start Date
                </label>
                <input
                  type="date"
                  id="start-date"
                  value={startDate}
                  onChange={handleStartDateChange}
                  className="px-3 py-1 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 ease-in-out"
                  aria-label="Filter start date"
                />
              </div>

              {/* End Date */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="end-date"
                  className="text-sm font-medium text-gray-700"
                >
                  End Date
                </label>
                <input
                  type="date"
                  id="end-date"
                  value={endDate}
                  onChange={handleEndDateChange}
                  min={startDate}
                  className="px-3 py-1 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 ease-in-out"
                  aria-label="Filter end date"
                />
              </div>

              {/* Supplier Filter */}
              <div className="flex flex-col gap-1 min-w-[180px]">
                <label
                  htmlFor="supplier_id"
                  className="text-sm font-medium text-gray-700"
                >
                  Supplier
                </label>
                <Select
                  id="supplier_id"
                  showSearch
                  value={supplier_id?._id || undefined}
                  onChange={(value) => {
                    const selectedSupplier = suppliersData?.data?.find(
                      (s) => s._id === value
                    );
                    setSupplier_id(selectedSupplier || null);
                  }}
                  className="w-full"
                  placeholder="Filter by supplier"
                  optionFilterProp="children"
                  allowClear
                  size="middle"
                >
                  {suppliersData?.data?.map((item: any) => (
                    <Option key={item._id} value={item._id}>
                      {item.name}
                    </Option>
                  ))}
                </Select>
              </div>
            </div>

            {/* Right Section - Search and Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search Input */}
              <div className="relative min-w-0 flex-1 sm:w-64">
                <input
                  type="text"
                  placeholder="Search records..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#39afd1] focus:border-transparent transition duration-200`}
                  aria-label="Search records"
                />
                <AiOutlineSearch
                  size={18}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
                />
              </div>

              <button
                className={`${styles.primary_button} !py-2 text-xs`}
                onClick={() => setAdd(true)}
              >
                <LiaPlusSquareSolid size={15} />
                <span className="max-md:hidden">Receive Item</span>
              </button>
              <button
                className={styles.export_btn}
                title="Export"
                onClick={() =>
                  exportData2(
                    `inventory/catalog/expense-receive/download-csv-report?startDate=${startDate}&endDate=${endDate}&supplier_id=${supplier_id?._id|| ""}`,
                    `Expense_receiving_history_report_${startDate}_${startDate}_${supplier_id?.name||""}`,
                    "csv"
                  )
                }
              >
                <MdDownload size={18} />
                <span className="max-md:hidden flex">Export</span>
              </button>
            </div>
          </div>

          {/* Optional: Display current filters */}
          {(startDate || endDate || searchTerm || supplier_id) && (
            <div className="mt-4 pt-3 border-t border-gray-200">
              <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                <span className="font-medium">Active filters:</span>
                {startDate && (
                  <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                    From: {new Date(startDate).toLocaleDateString()}
                  </span>
                )}
                {endDate && (
                  <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                    To: {new Date(endDate).toLocaleDateString()}
                  </span>
                )}
                {searchTerm && (
                  <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded-full">
                    Search: "{searchTerm}"
                  </span>
                )}
                {supplier_id && (
                  <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded-full">
                    Supplier: "{supplier_id?.name}"
                  </span>
                )}
                <button
                  onClick={() => {
                    setStartDate("");
                    setEndDate("");
                    setSearchTerm("");
                  }}
                  className="text-xs text-red-600 hover:text-red-800 underline ml-2"
                >
                  Clear all
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={styles.th}>No</th>
                <th className={`${styles.wide_tb_th} border`}>GRN NO</th>
                <th className={`${styles.wide_tb_th} border`}>EXP PO NO REF</th>
                <th className={`${styles.wide_tb_th} border`}>Date</th>
                <th className={`${styles.wide_tb_th} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th} border`}>Received By</th>
                <th className={`${styles.wide_tb_th} border`}>Updated By</th>
                <th className={`${styles.wide_tb_th} border`}>Updated At</th>
                <th className={`${styles.wide_tb_th} border`}>Status</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {receivingLogData?.data?.map((item, index) => (
                <tr
                  key={index}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 hover:cursor-pointer `}
                  onClick={() => handleViewDetails(item)}
                >
                  <td className={`${styles.td} border`}>
                    {(page - 1) * limit + index + 1}
                  </td>

                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.receive_no}
                  >
                    {item?.receive_no}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {item?.req_id?.expense_req_no}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.createdAt}
                  >
                    {formatDate4(item?.createdAt)}
                  </td>

                  <td className={`${styles.td} border truncate-25`}>
                    {item?.req_id.supplier_id?.name}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.received_by &&
                      item?.received_by?.firstname +
                        " " +
                        item?.received_by?.lastname}
                  </td>

                  <td className={`${styles.td} border`}>
                    {item?.updated_by &&
                      item?.updated_by?.firstname +
                        " " +
                        item?.updated_by?.lastname}
                  </td>

                  <td className={`${styles.td} border truncate-25`}>
                    {formatDate4(item?.updatedAt)}
                  </td>

                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.items[0]?.code?.stock_location}
                  >
                    {item?.req_id?.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex  mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={receivingLogData?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default ExpenseReceiving;
