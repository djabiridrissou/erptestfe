import { FaFileDownload, FaTimesCircle, FaUserCircle } from "react-icons/fa";
import { FiPlus } from "react-icons/fi";
import { PiExportBold } from "react-icons/pi";
import { useFetchPurchaseRequestsQuery } from "../../redux/features/catalog/requisitons";
import {
  exportData2,
  formatDate2,
  formatDate4,
  formatNumber,
} from "../../utils/helperFunction";
import { CiViewList } from "react-icons/ci";

import { FaClipboardList, FaEdit } from "react-icons/fa";
import { AiOutlineSearch } from "react-icons/ai";
import { Modal, Pagination, Select } from "antd";
import { useEffect, useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import EditModal from "../../utils/EditModal";
import EditStock from "../../Inventory_pages/stock/EditStock";
import CreateExpenseRequest from "./CreateExpenseRequest";
import {
  useFetchAllRequisitionsQuery,
  useCancelOtherPOMutation,
} from "../../redux/features/finance/requisitions";
import ExpenseDetails from "./ExpenseDetails";
import { company } from "../../utils/generalData";
import GenerateExpensePO from "./GenerateExpensePO";
import { useFetchSuppliersQuery } from "@/redux/features/finance/suppliers";
import Swal from "sweetalert2";
import { MdDownload } from "react-icons/md";
const { Option } = Select;

const ExpenseRequisitions = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const { data } = useFetchAllRequisitionsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    project_id: "",
    status: "",
    supplier_id: "",
    startDate: "",
    endDate: "",
  });

  const [activeTab, setActiveTab] = useState<string>("all");

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  return (
    <main>
      <h1 className="text-xl font-semibold px-4 py-2 text-black">
        Expense Requests Status
      </h1>
      <br />
      <div className="px-4">
        <nav className=" shadow-sm font-bold">
          <div className="flex gap-4">
            <button
              className={`w-[80px] border-b-2 ${
                activeTab === "all" ? "border-gray-700" : ""
              } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
              onClick={() => handleTabClick("all")}
            >
              All{""}
              {data?.pagination?.total}
            </button>
            <button
              className={`w-[150px] border-b-2 ${
                activeTab === "pending" ? "border-b-amber-700" : ""
              } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
              onClick={() => handleTabClick("pending")}
            >
              Pending {data?.totals?.pending}
            </button>
            <button
              className={`w-[150px] border-b-2 ${
                activeTab === "approved" ? "border-b-green-700" : ""
              } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
              onClick={() => handleTabClick("approved")}
            >
              Approved {data?.totals?.approved}
            </button>

            <button
              className={`w-[250px] border-b-2 ${
                activeTab === "approved_for_receiving"
                  ? "border-b-purple-700"
                  : ""
              } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
              onClick={() => handleTabClick("approved_for_receiving")}
            >
              Approved for Receiving {data?.totals?.required_receipt}
            </button>
            <button
              className={`w-[150px] border-b-2 ${
                activeTab === "denied" ? "border-b-red-700" : ""
              } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
              onClick={() => handleTabClick("denied")}
            >
              Denied {data?.totals?.denied}
            </button>
            <button
              className={`w-[150px] border-b-2 ${
                activeTab === "cancelled" ? "border-b-red-700" : ""
              } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
              onClick={() => handleTabClick("cancelled")}
            >
              Cancelled {data?.totals?.cancelled}
            </button>
          </div>
        </nav>

        {activeTab == "all" && (
          <AllExpenseRequisitions suppliersData={suppliersData} />
        )}
        {activeTab == "pending" && (
          <PendingExpenseRequisitions suppliersData={suppliersData} />
        )}
        {activeTab == "approved" && (
          <ApprovedExpenseRequisitions suppliersData={suppliersData} />
        )}
        {activeTab == "approved_for_receiving" && (
          <ApprovedForRecevingExpenseRequisitions
            suppliersData={suppliersData}
          />
        )}
        {activeTab == "denied" && (
          <DeniedExpenseRequisitions suppliersData={suppliersData} />
        )}
        {activeTab == "cancelled" && (
          <CancelledExpenseRequisitions suppliersData={suppliersData} />
        )}
      </div>
    </main>
  );
};

const AllExpenseRequisitions = ({ suppliersData }) => {
  PageTitle("All Expense Requests | P2P");

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [supplier_id, setSupplier_id] = useState<any>("");

  const statusFilter =
    selectedStatus === "All"
      ? [
          "Pending",
          "Approved",
          "Denied",
          "Delivered",
          "Undelivered",
          "Partially Received",
          "Cancelled"
        ]
      : [selectedStatus];

  const handleEditPopUp = (bank: any) => {
    setStock(bank);
    setEdit(true);
  };

  const handleViewDetails = async (order) => {
    setView(true);
    setExpense(order);
  };

  const { data: expenseRequests, refetch } = useFetchAllRequisitionsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    project_id: "",
    status: JSON.stringify(statusFilter),
    supplier_id: supplier_id?._id || "",
    startDate,
    endDate,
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
      {add && <CreateExpenseRequest setOpen={setAdd} refetch={refetch} />}

      {view && (
        <ExpenseDetails setOpen={setView} refetch={refetch} expense={expense} />
      )}

      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditStock}
          itemData={stock}
          refetch={refetch}
          big={true}
        />
      )}

      <div className="bg-white mt-5 p-4">
        <div className="space-y-4 p-4 bg-white rounded-lg shadow-sm">
          {/* Top Row - Entries and Search */}
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            {/* Entries per page */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-700 whitespace-nowrap">Show</span>
              <select
                name="limit"
                id="limit"
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-gray-700 whitespace-nowrap">entries</span>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                name="search"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              />
              <AiOutlineSearch
                size={18}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
            </div>

            <button
              className={styles.export_btn}
              title="Export"
              onClick={() =>
                exportData2(
                  `finance/purchase/expense/download-csv-report?status=${JSON.stringify(
                    statusFilter
                  )}&startDate=${startDate}&endDate=${endDate}&supplier_id=${
                    supplier_id?._id || ""
                  }`,
                  `expense_report_${startDate}_${startDate}_${
                    supplier_id?.name || ""
                  }`,
                  "csv"
                )
              }
            >
              <MdDownload size={18} />
              <span className="max-md:hidden flex">Export</span>
            </button>
          </div>

          {/* Advanced Filters - Collapsible for all screen sizes */}
          <details className="bg-gray-50 rounded-lg border border-gray-200">
            <summary className="px-4 py-3 cursor-pointer font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition duration-200 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
                  />
                </svg>
                Advanced Filters
              </span>
              <svg
                className="w-4 h-4 text-gray-400 transform transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </summary>

            <div className="px-4 pb-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Status Filter */}
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Denied">Denied</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Undelivered">Undelivered</option>
                    <option value="Partially Received">
                      Partially Received
                    </option>
                  </select>
                </div>

                {/* Start Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="start-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="start-date"
                    value={startDate}
                    onChange={handleStartDateChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter start date"
                  />
                </div>

                {/* End Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="end-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    End Date
                  </label>
                  <input
                    type="date"
                    id="end-date"
                    value={endDate}
                    onChange={handleEndDateChange}
                    min={startDate}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter end date"
                  />
                </div>

                {/* Supplier Filter */}
                <div className="space-y-1">
                  <label
                    htmlFor="supplier_id"
                    className="block text-sm font-medium text-gray-700"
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
            </div>
          </details>

          {/* Clear Filters Button */}
          <div className="flex justify-end">
            <button
              onClick={() => {
                setSelectedStatus("All");
                setStartDate("");
                setEndDate("");
                setSupplier_id(null);
                setSearchTerm("");
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition duration-200"
            >
              Clear All Filters
            </button>
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>No</th>
                <th className={`${styles.wide_tb_th2} border`}>Request No.</th>
                <th className={`${styles.th} border`}>Type</th>
                <th className={`${styles.wide_tb_th2} border text-right`}>
                  Total Amount
                </th>
                <th className={`${styles.th} border font-extrabold`}>CY</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Receipt Required
                </th>
                <th className={`${styles.wide_tb_th} border`}>Created By</th>
                <th className={`${styles.wide_tb_th2} border`}>Created At</th>
                <th className={`${styles.th} text-center border hidden`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {expenseRequests?.data && expenseRequests?.data?.length > 0 ? (
                expenseRequests?.data?.map((item, index) => (
                  <tr
                    title="Click to view details"
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      onClick={() => handleViewDetails(item)}
                      className={`${styles.td} border truncate-25`}
                      title={item.expense_req_no}
                    >
                      <span className="flex items-center gap-4">
                        <span
                          className={`${
                            item?.status == "Approved"
                              ? "bg-green-800"
                              : item?.status == "Denied"
                              ? "bg-red-600"
                              : item.status == "Delivered"
                              ? "bg-blue-600"
                              : item.status == "Undelivered"
                              ? "bg-purple-500"
                              : item.status == "Partially Received" &&
                                "bg-orange-500"
                          } bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white `}
                        >
                          <FaClipboardList className="text-[12px]" />
                          {item?.expense_req_no}
                        </span>
                      </span>
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.type}
                    </td>
                    <td
                      className={`${styles.td} border text-right`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {formatNumber(item?.total_amount)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 bg-red-500 font-extrabold text-white`}
                    >
                      {item?.currency}
                    </td>
                    <td className={`${styles.td} border truncate-25`}>
                      {item.requireReceipt ? (
                        <span className="text-green-600 font-semibold">
                          Required
                        </span>
                      ) : (
                        <span className="text-gray-500 italic">
                          Not Required
                        </span>
                      )}
                    </td>
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.created_by &&
                        item?.created_by?.firstname +
                          " " +
                          item?.created_by?.lastname}{" "}
                    </td>
                    <td className={`${styles.td} border`}>
                      {formatDate2(item?.createdAt)}
                    </td>

                    <td className={`${styles.td} border hidden`}>
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                          title="Edit"
                          onClick={() => handleEditPopUp(item)}
                        >
                          <FaEdit size={14} className="" />
                        </span>
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border-y text-center py-2" colSpan={12}>
                    <span className="text-red-500 font-bold">No data</span>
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
            total={expenseRequests?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

const ApprovedExpenseRequisitions = ({ suppliersData }) => {
  PageTitle("Approved Expense Requests | P2P");

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedStatus, setSelectedStatus] = useState("Approved");
  const [supplier_id, setSupplier_id] = useState<any>("");

  const statusFilter =
    selectedStatus === "All"
      ? ["Delivered", "Undelivered", "Partially Received"]
      : [selectedStatus];

  const [po, setPO] = useState(false);
  const [order, setOrder] = useState({});

  const handleDownloadPO = async (order) => {
    setPO(true);
    setOrder(order);
  };

  const handleDownloadPOClose = async (order) => {
    setPO(false);
    setOrder({});
  };

  const handleViewDetails = async (order) => {
    setView(true);
    setExpense(order);
  };

  const { data: expenseRequests, refetch } = useFetchAllRequisitionsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    project_id: "",
    status: JSON.stringify(statusFilter),
    supplier_id: supplier_id?._id || "",
    startDate,
    endDate,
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
      {add && <CreateExpenseRequest setOpen={setAdd} refetch={refetch} />}

      {view && (
        <ExpenseDetails setOpen={setView} refetch={refetch} expense={expense} />
      )}

      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditStock}
          itemData={stock}
          refetch={refetch}
          big={true}
        />
      )}

      <Modal
        width={"90%"}
        open={po}
        onCancel={handleDownloadPOClose}
        footer={null}
      >
        <GenerateExpensePO data={order} company={company} />
      </Modal>
      <div className="bg-white mt-5 p-4">
        <div className="space-y-4 p-4 bg-white rounded-lg shadow-sm">
          {/* Top Row - Entries and Search */}
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            {/* Entries per page */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-700 whitespace-nowrap">Show</span>
              <select
                name="limit"
                id="limit"
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-gray-700 whitespace-nowrap">entries</span>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                name="search"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              />
              <AiOutlineSearch
                size={18}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
            </div>

            <button
              className={styles.export_btn}
              title="Export"
              onClick={() =>
                exportData2(
                  `finance/purchase/expense/download-csv-report?status=${JSON.stringify(
                    statusFilter
                  )}&startDate=${startDate}&endDate=${endDate}&supplier_id=${
                    supplier_id?._id || ""
                  }`,
                  `expense_report_${startDate}_${startDate}_${
                    supplier_id?.name || ""
                  }`,
                  "csv"
                )
              }
            >
              <MdDownload size={18} />
              <span className="max-md:hidden flex">Export</span>
            </button>
          </div>

          {/* Advanced Filters - Collapsible for all screen sizes */}
          <details className="bg-gray-50 rounded-lg border border-gray-200">
            <summary className="px-4 py-3 cursor-pointer font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition duration-200 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
                  />
                </svg>
                Advanced Filters
              </span>
              <svg
                className="w-4 h-4 text-gray-400 transform transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </summary>

            <div className="px-4 pb-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Status Filter */}

                {/* Start Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="start-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="start-date"
                    value={startDate}
                    onChange={handleStartDateChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter start date"
                  />
                </div>

                {/* End Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="end-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    End Date
                  </label>
                  <input
                    type="date"
                    id="end-date"
                    value={endDate}
                    onChange={handleEndDateChange}
                    min={startDate}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter end date"
                  />
                </div>

                {/* Supplier Filter */}
                <div className="space-y-1">
                  <label
                    htmlFor="supplier_id"
                    className="block text-sm font-medium text-gray-700"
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
            </div>
          </details>

          {/* Clear Filters Button */}
          <div className="flex justify-end">
            <button
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setSupplier_id(null);
                setSearchTerm("");
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition duration-200"
            >
              Clear All Filters
            </button>
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>No</th>
                <th className={`${styles.wide_tb_th2} border`}>Request No.</th>
                <th className={`${styles.wide_tb_th2} border`}>Type</th>
                <th className={`${styles.wide_tb_th2} border text-right`}>
                  Total Amount
                </th>
                <th className={`${styles.th} border font-extrabold`}>CY</th>
                <th className={`${styles.wide_tb_th} border`}>Created By</th>
                <th className={`${styles.wide_tb_th2} border`}>Created At</th>
                <th className={`${styles.th} text-center border`}>Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {expenseRequests?.data && expenseRequests?.data?.length > 0 ? (
                expenseRequests?.data?.map((item, index) => (
                  <tr
                    title="Click to view details"
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      onClick={() => handleViewDetails(item)}
                      className={`${styles.td} border truncate-25`}
                      title={item.expense_req_no}
                    >
                      <span className="flex items-center gap-4">
                        <span
                          className={`${
                            item?.status == "Approved"
                              ? "bg-green-800"
                              : item?.status == "Denied" && "bg-red-600"
                          } bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white `}
                        >
                          <FaClipboardList className="text-[12px]" />
                          {item?.expense_req_no}
                        </span>
                      </span>
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.type}
                    </td>
                    <td
                      className={`${styles.td} border text-right`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {formatNumber(item?.total_amount)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 bg-red-500 font-extrabold text-white`}
                    >
                      {item?.currency}
                    </td>
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.created_by &&
                        item?.created_by?.firstname +
                          " " +
                          item?.created_by?.lastname}{" "}
                    </td>
                    <td className={`${styles.td} border`}>
                      {formatDate2(item?.createdAt)}
                    </td>

                    <td className={`${styles.td} border`}>
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className={`bg-blue-700 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white cursor-pointer`}
                          title="P0"
                          onClick={() => handleDownloadPO(item)}
                          hidden={item?.type !== "Other"}
                        >
                          <FaFileDownload size={14} />
                          PO
                        </span>
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border-y text-center py-2" colSpan={12}>
                    <span className="text-red-500 font-bold">No data</span>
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
            total={expenseRequests?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

const ApprovedForRecevingExpenseRequisitions = ({ suppliersData }) => {
  PageTitle("Approved For Receiving Requests | P2P");

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [supplier_id, setSupplier_id] = useState<any>("");

  const [po, setPO] = useState(false);
  const [order, setOrder] = useState({});

  const statusFilter =
    selectedStatus === "All"
      ? ["Delivered", "Undelivered", "Partially Received"]
      : [selectedStatus];

  const handleDownloadPO = async (order) => {
    setPO(true);
    setOrder(order);
  };

  const handleDownloadPOClose = async (order) => {
    setPO(false);
    setOrder({});
  };

  const handleViewDetails = async (order) => {
    setView(true);
    setExpense(order);
  };

  const { data: expenseRequests, refetch } = useFetchAllRequisitionsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    project_id: "",
    status: JSON.stringify(statusFilter),
    supplier_id: supplier_id?._id || "",
    startDate,
    endDate,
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

  const [cancelPO, { data: cancelledPo, isSuccess, isLoading, error }] =
    useCancelOtherPOMutation();

  const handleCancelPO = async (order) => {
    console.log("order", order);
    const { value: notes } = await Swal.fire({
      title: "Cancel Expenso Purchase Order",
      text: "This action is irreversible. Do you still want to proceed?",
      input: "textarea",
      inputLabel: "Reason for cancellation",
      inputPlaceholder: "Enter your reason here...",
      inputAttributes: {
        "aria-label": "Reason for cancellation",
      },
      showCancelButton: true,
      confirmButtonText: "Yes, Cancel PO",
      cancelButtonText: "No",
      confirmButtonColor: "#d32f2f",
      cancelButtonColor: "#6c757d",
      inputValidator: (value) => {
        if (!value) {
          return "Cancellation reason is required.";
        }
      },
    });

    if (notes) {
      try {
        await cancelPO({ id: order._id, notes }); // Your RTK or fetch handler
        // toast.success("Purchase Order cancelled successfully");
      } catch (err) {
        // toast.error("Failed to cancel PO");
      }
    }
  };

  useEffect(() => {
    if (isSuccess) {
      Swal.fire({
        title: cancelledPo?.message || "Decision recorded.",
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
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

  return (
    <>
      {add && <CreateExpenseRequest setOpen={setAdd} refetch={refetch} />}

      {view && (
        <ExpenseDetails setOpen={setView} refetch={refetch} expense={expense} />
      )}

      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditStock}
          itemData={stock}
          refetch={refetch}
          big={true}
        />
      )}

      <Modal
        width={"90%"}
        open={po}
        onCancel={handleDownloadPOClose}
        footer={null}
      >
        <GenerateExpensePO data={order} company={company} />
      </Modal>
      <div className="bg-white mt-5 p-4">
        <div className="space-y-4 p-4 bg-white rounded-lg shadow-sm">
          {/* Top Row - Entries and Search */}
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            {/* Entries per page */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-700 whitespace-nowrap">Show</span>
              <select
                name="limit"
                id="limit"
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-gray-700 whitespace-nowrap">entries</span>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                name="search"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              />
              <AiOutlineSearch
                size={18}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
            </div>
            <button
              className={styles.export_btn}
              title="Export"
              onClick={() =>
                exportData2(
                  `finance/purchase/expense/download-csv-report?status=${JSON.stringify(
                    statusFilter
                  )}&startDate=${startDate}&endDate=${endDate}&supplier_id=${
                    supplier_id?._id || ""
                  }`,
                  `expense_report_${startDate}_${startDate}_${
                    supplier_id?.name || ""
                  }`,
                  "csv"
                )
              }
            >
              <MdDownload size={18} />
              <span className="max-md:hidden flex">Export</span>
            </button>
          </div>

          {/* Advanced Filters - Collapsible for all screen sizes */}
          <details className="bg-gray-50 rounded-lg border border-gray-200">
            <summary className="px-4 py-3 cursor-pointer font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition duration-200 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
                  />
                </svg>
                Advanced Filters
              </span>
              <svg
                className="w-4 h-4 text-gray-400 transform transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </summary>

            <div className="px-4 pb-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Status Filter */}
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Undelivered">Undelivered</option>
                    <option value="Partially Received">
                      Partially Received
                    </option>
                  </select>
                </div>

                {/* Start Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="start-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="start-date"
                    value={startDate}
                    onChange={handleStartDateChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter start date"
                  />
                </div>

                {/* End Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="end-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    End Date
                  </label>
                  <input
                    type="date"
                    id="end-date"
                    value={endDate}
                    onChange={handleEndDateChange}
                    min={startDate}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter end date"
                  />
                </div>

                {/* Supplier Filter */}
                <div className="space-y-1">
                  <label
                    htmlFor="supplier_id"
                    className="block text-sm font-medium text-gray-700"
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
            </div>
          </details>

          {/* Clear Filters Button */}
          <div className="flex justify-end">
            <button
              onClick={() => {
                setSelectedStatus("All");
                setStartDate("");
                setEndDate("");
                setSupplier_id(null);
                setSearchTerm("");
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition duration-200"
            >
              Clear All Filters
            </button>
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>No</th>
                <th className={`${styles.wide_tb_th2} border`}>Request No.</th>
                <th className={`${styles.th} border`}>Type</th>
                <th className={`${styles.wide_tb_th2} border text-right`}>
                  Total Amount
                </th>
                <th className={`${styles.th} border font-extrabold`}>CY</th>
                <th className={`${styles.wide_tb_th} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th2} border`}>Status</th>
                <th className={`${styles.wide_tb_th} border`}>Created By</th>
                <th className={`${styles.wide_tb_th2} border`}>Created At</th>
                <th className={`${styles.th} text-center border`}>Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {expenseRequests?.data && expenseRequests?.data?.length > 0 ? (
                expenseRequests?.data?.map((item, index) => (
                  <tr
                    title="Click to view details"
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      onClick={() => handleViewDetails(item)}
                      className={`${styles.td} border truncate-25`}
                      title={item.expense_req_no}
                    >
                      <span className="flex items-center gap-4">
                        <span
                          className={`
                            ${
                              item.status === "Delivered"
                                ? "bg-blue-600"
                                : item.status === "Undelivered"
                                ? "bg-purple-500"
                                : item.status === "Partially Received"
                                ? "bg-orange-500"
                                : "bg-gray-400"
                            }
                            px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white
                          `}
                        >
                          <FaClipboardList className="text-[12px]" />
                          {item?.expense_req_no}
                        </span>
                      </span>
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.type}
                    </td>
                    <td
                      className={`${styles.td} border text-right`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {formatNumber(item?.total_amount)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 bg-red-500 font-extrabold text-white`}
                    >
                      {item?.currency}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 font-mono bg-gray-500 text-white`}
                      title={item?.supplier_id?.name}
                    >
                      {item?.supplier_id?.name ?? "-"}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.status}
                    </td>
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.created_by &&
                        item?.created_by?.firstname +
                          " " +
                          item?.created_by?.lastname}{" "}
                    </td>
                    <td className={`${styles.td} border`}>
                      {formatDate2(item?.createdAt)}
                    </td>

                    <td className={`${styles.td} border`}>
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className={`bg-blue-700 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white cursor-pointer`}
                          title="P0"
                          onClick={() => handleDownloadPO(item)}
                          hidden={item?.type !== "Other"}
                        >
                          <FaFileDownload size={14} />
                          PO
                        </span>
                        <button
                          className={`px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white
    ${
      ["Delivered", "Partially Received"].includes(item.status)
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-red-600 hover:bg-red-500 cursor-pointer"
    }`}
                          title={
                            ["Delivered", "Partially Received"].includes(
                              item.status
                            )
                              ? "PO already partially received or delivered"
                              : "Cancel PO"
                          }
                          onClick={
                            !["Delivered", "Partially Received"].includes(
                              item.status
                            )
                              ? () => handleCancelPO(item)
                              : undefined
                          }
                          disabled={[
                            "Delivered",
                            "Partially Received",
                          ].includes(item.status)}
                        >
                          <FaTimesCircle size={14} />
                          Cancel
                        </button>
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border-y text-center py-2" colSpan={12}>
                    <span className="text-red-500 font-bold">No data</span>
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
            total={expenseRequests?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

const PendingExpenseRequisitions = ({ suppliersData }) => {
  PageTitle("Pending Expense Requests | P2P");

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedStatus, setSelectedStatus] = useState("Pending");
  const [supplier_id, setSupplier_id] = useState<any>("");

  const statusFilter =
    selectedStatus === "All"
      ? ["Delivered", "Undelivered", "Partially Received"]
      : [selectedStatus];

  const handleEditPopUp = (bank: any) => {
    setStock(bank);
    setEdit(true);
  };

  const handleViewDetails = async (order) => {
    setView(true);
    setExpense(order);
  };

  const { data: expenseRequests, refetch } = useFetchAllRequisitionsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    project_id: "",
    status: JSON.stringify(statusFilter),
    supplier_id: supplier_id?._id || "",
    startDate,
    endDate,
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
      {add && <CreateExpenseRequest setOpen={setAdd} refetch={refetch} />}

      {view && (
        <ExpenseDetails setOpen={setView} refetch={refetch} expense={expense} />
      )}

      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditStock}
          itemData={stock}
          refetch={refetch}
          big={true}
        />
      )}

      <div className="bg-white mt-5 p-4">
        <div className="space-y-4 p-4 bg-white rounded-lg shadow-sm">
          {/* Top Row - Entries and Search */}
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            {/* Entries per page */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-700 whitespace-nowrap">Show</span>
              <select
                name="limit"
                id="limit"
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-gray-700 whitespace-nowrap">entries</span>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                name="search"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              />
              <AiOutlineSearch
                size={18}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
            </div>
            <button
              className={styles.export_btn}
              title="Export"
              onClick={() =>
                exportData2(
                  `finance/purchase/expense/download-csv-report?status=${JSON.stringify(
                    statusFilter
                  )}&startDate=${startDate}&endDate=${endDate}&supplier_id=${
                    supplier_id?._id || ""
                  }`,
                  `expense_report_${startDate}_${startDate}_${
                    supplier_id?.name || ""
                  }`,
                  "csv"
                )
              }
            >
              <MdDownload size={18} />
              <span className="max-md:hidden flex">Export</span>
            </button>
          </div>

          {/* Advanced Filters - Collapsible for all screen sizes */}
          <details className="bg-gray-50 rounded-lg border border-gray-200">
            <summary className="px-4 py-3 cursor-pointer font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition duration-200 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
                  />
                </svg>
                Advanced Filters
              </span>
              <svg
                className="w-4 h-4 text-gray-400 transform transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </summary>

            <div className="px-4 pb-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Status Filter */}

                {/* Start Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="start-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="start-date"
                    value={startDate}
                    onChange={handleStartDateChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter start date"
                  />
                </div>

                {/* End Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="end-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    End Date
                  </label>
                  <input
                    type="date"
                    id="end-date"
                    value={endDate}
                    onChange={handleEndDateChange}
                    min={startDate}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter end date"
                  />
                </div>

                {/* Supplier Filter */}
                <div className="space-y-1">
                  <label
                    htmlFor="supplier_id"
                    className="block text-sm font-medium text-gray-700"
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
            </div>
          </details>

          {/* Clear Filters Button */}
          <div className="flex justify-end">
            <button
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setSupplier_id(null);
                setSearchTerm("");
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition duration-200"
            >
              Clear All Filters
            </button>
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>No</th>
                <th className={`${styles.wide_tb_th2} border`}>Request No.</th>
                <th className={`${styles.th} border`}>Type</th>
                <th className={`${styles.wide_tb_th2} border text-right`}>
                  Total Amount
                </th>
                <th className={`${styles.th} border font-extrabold`}>CY</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Receipt Required
                </th>
                <th className={`${styles.wide_tb_th} border`}>Created By</th>
                <th className={`${styles.wide_tb_th2} border`}>Created At</th>
                <th className={`${styles.th} text-center border hidden`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {expenseRequests?.data && expenseRequests?.data?.length > 0 ? (
                expenseRequests?.data?.map((item, index) => (
                  <tr
                    title="Click to view details"
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      onClick={() => handleViewDetails(item)}
                      className={`${styles.td} border truncate-25`}
                      title={item.expense_req_no}
                    >
                      <span className="flex items-center gap-4">
                        <span
                          className={`${
                            item?.status == "Approved"
                              ? "bg-green-800"
                              : item?.status == "Denied" && "bg-red-600"
                          } bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white `}
                        >
                          <FaClipboardList className="text-[12px]" />
                          {item?.expense_req_no}
                        </span>
                      </span>
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.type}
                    </td>
                    <td
                      className={`${styles.td} border text-right`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {formatNumber(item?.total_amount)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 bg-red-500 font-extrabold text-white`}
                    >
                      {item?.currency}
                    </td>
                    <td className={`${styles.td} border truncate-25`}>
                      {item.requireReceipt ? (
                        <span className="text-green-600 font-semibold">
                          Required
                        </span>
                      ) : (
                        <span className="text-gray-500 italic">
                          Not Required
                        </span>
                      )}
                    </td>
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.created_by &&
                        item?.created_by?.firstname +
                          " " +
                          item?.created_by?.lastname}{" "}
                    </td>
                    <td className={`${styles.td} border`}>
                      {formatDate2(item?.createdAt)}
                    </td>

                    <td className={`${styles.td} border hidden`}>
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                          title="Edit"
                          onClick={() => handleEditPopUp(item)}
                        >
                          <FaEdit size={14} className="" />
                        </span>
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border-y text-center py-2" colSpan={12}>
                    <span className="text-red-500 font-bold">No data</span>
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
            total={expenseRequests?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

const DeniedExpenseRequisitions = ({ suppliersData }) => {
  PageTitle("Denied Expense Requests | P2P");

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedStatus, setSelectedStatus] = useState("Denied");
  const [supplier_id, setSupplier_id] = useState<any>("");

  const statusFilter =
    selectedStatus === "All"
      ? ["Delivered", "Undelivered", "Partially Received"]
      : [selectedStatus];
  const handleEditPopUp = (bank: any) => {
    setStock(bank);
    setEdit(true);
  };

  const handleViewDetails = async (order) => {
    setView(true);
    setExpense(order);
  };

  const { data: expenseRequests, refetch } = useFetchAllRequisitionsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    project_id: "",
    status: JSON.stringify(statusFilter),
    supplier_id: supplier_id?._id || "",
    startDate,
    endDate,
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
      {add && <CreateExpenseRequest setOpen={setAdd} refetch={refetch} />}

      {view && (
        <ExpenseDetails setOpen={setView} refetch={refetch} expense={expense} />
      )}

      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditStock}
          itemData={stock}
          refetch={refetch}
          big={true}
        />
      )}

      <div className="bg-white mt-5 p-4">
        <div className="space-y-4 p-4 bg-white rounded-lg shadow-sm">
          {/* Top Row - Entries and Search */}
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            {/* Entries per page */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-700 whitespace-nowrap">Show</span>
              <select
                name="limit"
                id="limit"
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-gray-700 whitespace-nowrap">entries</span>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                name="search"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              />
              <AiOutlineSearch
                size={18}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
            </div>

            <button
              className={styles.export_btn}
              title="Export"
              onClick={() =>
                exportData2(
                  `finance/purchase/expense/download-csv-report?status=${JSON.stringify(
                    statusFilter
                  )}&startDate=${startDate}&endDate=${endDate}&supplier_id=${
                    supplier_id?._id || ""
                  }`,
                  `expense_report_${startDate}_${startDate}_${
                    supplier_id?.name || ""
                  }`,
                  "csv"
                )
              }
            >
              <MdDownload size={18} />
              <span className="max-md:hidden flex">Export</span>
            </button>
          </div>

          {/* Advanced Filters - Collapsible for all screen sizes */}
          <details className="bg-gray-50 rounded-lg border border-gray-200">
            <summary className="px-4 py-3 cursor-pointer font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition duration-200 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
                  />
                </svg>
                Advanced Filters
              </span>
              <svg
                className="w-4 h-4 text-gray-400 transform transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </summary>

            <div className="px-4 pb-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Status Filter */}

                {/* Start Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="start-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="start-date"
                    value={startDate}
                    onChange={handleStartDateChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter start date"
                  />
                </div>

                {/* End Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="end-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    End Date
                  </label>
                  <input
                    type="date"
                    id="end-date"
                    value={endDate}
                    onChange={handleEndDateChange}
                    min={startDate}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter end date"
                  />
                </div>

                {/* Supplier Filter */}
                <div className="space-y-1">
                  <label
                    htmlFor="supplier_id"
                    className="block text-sm font-medium text-gray-700"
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
            </div>
          </details>

          {/* Clear Filters Button */}
          <div className="flex justify-end">
            <button
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setSupplier_id(null);
                setSearchTerm("");
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition duration-200"
            >
              Clear All Filters
            </button>
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>No</th>
                <th className={`${styles.wide_tb_th2} border`}>Request No.</th>
                <th className={`${styles.th} border`}>Type</th>
                <th className={`${styles.wide_tb_th2} border text-right`}>
                  Total Amount
                </th>
                <th className={`${styles.th} border font-extrabold`}>CY</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Receipt Required
                </th>
                <th className={`${styles.wide_tb_th} border`}>Created By</th>
                <th className={`${styles.wide_tb_th2} border`}>Created At</th>
                <th className={`${styles.th} text-center border hidden`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {expenseRequests?.data && expenseRequests?.data?.length > 0 ? (
                expenseRequests?.data?.map((item, index) => (
                  <tr
                    title="Click to view details"
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      onClick={() => handleViewDetails(item)}
                      className={`${styles.td} border truncate-25`}
                      title={item.expense_req_no}
                    >
                      <span className="flex items-center gap-4">
                        <span
                          className={`${
                            item?.status == "Approved"
                              ? "bg-green-800"
                              : item?.status == "Denied" && "bg-red-600"
                          } bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white `}
                        >
                          <FaClipboardList className="text-[12px]" />
                          {item?.expense_req_no}
                        </span>
                      </span>
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.type}
                    </td>
                    <td
                      className={`${styles.td} border text-right`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {formatNumber(item?.total_amount)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 bg-red-500 font-extrabold text-white`}
                    >
                      {item?.currency}
                    </td>
                    <td className={`${styles.td} border truncate-25`}>
                      {item.requireReceipt ? (
                        <span className="text-green-600 font-semibold">
                          Required
                        </span>
                      ) : (
                        <span className="text-gray-500 italic">
                          Not Required
                        </span>
                      )}
                    </td>
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.created_by &&
                        item?.created_by?.firstname +
                          " " +
                          item?.created_by?.lastname}{" "}
                    </td>
                    <td className={`${styles.td} border`}>
                      {formatDate2(item?.createdAt)}
                    </td>

                    <td className={`${styles.td} border hidden`}>
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                          title="Edit"
                          onClick={() => handleEditPopUp(item)}
                        >
                          <FaEdit size={14} className="" />
                        </span>
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border-y text-center py-2" colSpan={12}>
                    <span className="text-red-500 font-bold">No data</span>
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
            total={expenseRequests?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

const CancelledExpenseRequisitions = ({ suppliersData }) => {
  PageTitle("Denied Expense Requests | P2P");

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedStatus, setSelectedStatus] = useState("Cancelled");
  const [supplier_id, setSupplier_id] = useState<any>("");

  const statusFilter =
    selectedStatus === "All"
      ? ["Delivered", "Undelivered", "Partially Received"]
      : [selectedStatus];
  const handleEditPopUp = (bank: any) => {
    setStock(bank);
    setEdit(true);
  };

  const handleViewDetails = async (order) => {
    setView(true);
    setExpense(order);
  };

  const { data: expenseRequests, refetch } = useFetchAllRequisitionsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    project_id: "",
    status: JSON.stringify(statusFilter),
    supplier_id: supplier_id?._id || "",
    startDate,
    endDate,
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
      {add && <CreateExpenseRequest setOpen={setAdd} refetch={refetch} />}

      {view && (
        <ExpenseDetails setOpen={setView} refetch={refetch} expense={expense} />
      )}

      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditStock}
          itemData={stock}
          refetch={refetch}
          big={true}
        />
      )}

      <div className="bg-white mt-5 p-4">
        <div className="space-y-4 p-4 bg-white rounded-lg shadow-sm">
          {/* Top Row - Entries and Search */}
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            {/* Entries per page */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-700 whitespace-nowrap">Show</span>
              <select
                name="limit"
                id="limit"
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-gray-700 whitespace-nowrap">entries</span>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                name="search"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              />
              <AiOutlineSearch
                size={18}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
            </div>
            <button
              className={styles.export_btn}
              title="Export"
              onClick={() =>
                exportData2(
                  `finance/purchase/expense/download-csv-report?status=${JSON.stringify(
                    statusFilter
                  )}&startDate=${startDate}&endDate=${endDate}&supplier_id=${
                    supplier_id?._id || ""
                  }`,
                  `expense_report_${startDate}_${startDate}_${
                    supplier_id?.name || ""
                  }`,
                  "csv"
                )
              }
            >
              <MdDownload size={18} />
              <span className="max-md:hidden flex">Export</span>
            </button>
          </div>

          {/* Advanced Filters - Collapsible for all screen sizes */}
          <details className="bg-gray-50 rounded-lg border border-gray-200">
            <summary className="px-4 py-3 cursor-pointer font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition duration-200 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
                  />
                </svg>
                Advanced Filters
              </span>
              <svg
                className="w-4 h-4 text-gray-400 transform transition-transform duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </summary>

            <div className="px-4 pb-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Status Filter */}

                {/* Start Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="start-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="start-date"
                    value={startDate}
                    onChange={handleStartDateChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter start date"
                  />
                </div>

                {/* End Date */}
                <div className="space-y-1">
                  <label
                    htmlFor="end-date"
                    className="block text-sm font-medium text-gray-700"
                  >
                    End Date
                  </label>
                  <input
                    type="date"
                    id="end-date"
                    value={endDate}
                    onChange={handleEndDateChange}
                    min={startDate}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    aria-label="Filter end date"
                  />
                </div>

                {/* Supplier Filter */}
                <div className="space-y-1">
                  <label
                    htmlFor="supplier_id"
                    className="block text-sm font-medium text-gray-700"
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
            </div>
          </details>

          {/* Clear Filters Button */}
          <div className="flex justify-end">
            <button
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setSupplier_id(null);
                setSearchTerm("");
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition duration-200"
            >
              Clear All Filters
            </button>
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>No</th>
                <th className={`${styles.wide_tb_th2} border`}>Request No.</th>
                <th className={`${styles.th} border`}>Type</th>
                <th className={`${styles.wide_tb_th2} border text-right`}>
                  Total Amount
                </th>
                <th className={`${styles.th} border font-extrabold`}>CY</th>
                <th className={`${styles.wide_tb_th2} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Receipt Required
                </th>
                <th className={`${styles.wide_tb_th} border`}>Created By</th>
                <th className={`${styles.wide_tb_th2} border`}>Created At</th>
                <th className={`${styles.wide_tb_th2} border`}>
                  Cancelled Date
                </th>
                <th className={`${styles.wide_tb_th2} border`}>Reason</th>
                <th className={`${styles.th} text-center border hidden`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {expenseRequests?.data && expenseRequests?.data?.length > 0 ? (
                expenseRequests?.data?.map((item, index) => (
                  <tr
                    title="Click to view details"
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      onClick={() => handleViewDetails(item)}
                      className={`${styles.td} border truncate-25`}
                      title={item.expense_req_no}
                    >
                      <span className="flex items-center gap-4">
                        <span
                          className={`${
                            item?.status == "Approved"
                              ? "bg-green-800"
                              : item?.status == "Denied" && "bg-red-600"
                          } bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white `}
                        >
                          <FaClipboardList className="text-[12px]" />
                          {item?.expense_req_no}
                        </span>
                      </span>
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.type}
                    </td>
                    <td
                      className={`${styles.td} border text-right`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {formatNumber(item?.total_amount)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 bg-red-500 font-extrabold text-white`}
                    >
                      {item?.currency}
                    </td>
                    <td
                      onClick={() => handleViewDetails(item)}
                      className={`${styles.td} border truncate-25 font-mono bg-gray-500 text-white`}
                      title={item?.supplier_id?.name}
                    >
                      {item?.supplier_id?.name}
                    </td>
                    <td className={`${styles.td} border truncate-25`}>
                      {item.requireReceipt ? (
                        <span className="text-green-600 font-semibold">
                          Required
                        </span>
                      ) : (
                        <span className="text-gray-500 italic">
                          Not Required
                        </span>
                      )}
                    </td>
                    <td
                      className={`${styles.td} border`}
                      onClick={() => handleViewDetails(item)}
                    >
                      {item?.created_by &&
                        item?.created_by?.firstname +
                          " " +
                          item?.created_by?.lastname}{" "}
                    </td>
                    <td className={`${styles.td} border`}>
                      {formatDate2(item?.createdAt)}
                    </td>

                    <td
                      onClick={() => handleViewDetails(item)}
                      className={`${styles.td} border truncate-25`}
                      title={item.updatedAt}
                    >
                      {formatDate4(item?.updatedAt)}
                    </td>

                    <td
                      onClick={() => handleViewDetails(item)}
                      className={`${styles.td} border truncate-25 font-mono`}
                      title={item?.notes}
                    >
                      {item?.notes}
                    </td>
                    <td className={`${styles.td} border hidden`}>
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                          title="Edit"
                          onClick={() => handleEditPopUp(item)}
                        >
                          <FaEdit size={14} className="" />
                        </span>
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border-y text-center py-2" colSpan={12}>
                    <span className="text-red-500 font-bold">No data</span>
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
            total={expenseRequests?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};
export default ExpenseRequisitions;
