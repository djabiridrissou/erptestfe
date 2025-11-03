import { FaClipboardList, FaEdit } from "react-icons/fa";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { Pagination, Select } from "antd";
import { useEffect, useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { useDeleteStockItemMutation } from "../../redux/features/inventory/stock";
import {
  exportData2,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";
import Swal from "sweetalert2";
import EditModal from "../../utils/EditModal";
import EditStock from "../../Inventory_pages/stock/EditStock";
import CreateExpenseRequest from "./CreateExpenseRequest";
import { useFetchAllRequisitionsQuery } from "../../redux/features/finance/requisitions";
import { useParams } from "react-router-dom";
import ExpenseDetails from "./ExpenseDetails";
import EditExpenseRequest from "./EditExpenseRequest";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
import { useFetchSuppliersQuery } from "@/redux/features/finance/suppliers";
import { MdDownload } from "react-icons/md";
const { Option } = Select;

const PurchaseOrderList = () => {
  PageTitle("Expense Requests | Project");
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const { id: project_id } = useParams();

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string[] | string>(
    "All"
  );

  const statusFilter =
    selectedStatus === "All"
      ? [
          "Pending",
          "Approved",
          "Denied",
          "Delivered",
          "Undelivered",
          "Partially Received",
        ]
      : Array.isArray(selectedStatus)
      ? selectedStatus
      : [selectedStatus];

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [supplier_id, setSupplier_id] = useState<any>("");

  const handleEditPopUp = (expense: any) => {
    setExpense(expense);
    setEdit(true);
  };

  const handleViewDetails = async (order) => {
    setView(true);
    setExpense(order);
  };

  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const { data: expenseRequests, refetch } = useFetchAllRequisitionsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    project_id,
    status: JSON.stringify(statusFilter),
    supplier_id: supplier_id?._id || "",
    startDate,
    endDate,
  });

  const [
    deleteProduct,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useDeleteStockItemMutation();

  useEffect(() => {
    if (isDeletingSuccess) {
      const message = `${deletedData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
    }
    if (deletionError) {
      if ("data" in deletionError) {
        const errorData = deletionError as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isDeletingSuccess, deletionError]);

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleStatusChange = (e) => {
    const value = e.target.value;

    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        setSelectedStatus(parsed);
        return;
      }
    } catch {
      // Not a JSON string, use as-is
    }

    setSelectedStatus(value);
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

      {edit && (
        <EditExpenseRequest
          itemData={expense}
          setOpen={setEdit}
          refetch={refetch}
        />
      )}

      {view && (
        <ExpenseDetails setOpen={setView} refetch={refetch} expense={expense} />
      )}

      <div className="bg-white mt-5 p-4 ">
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
            <div className="flex items-center gap-2">
              <button
                className={`${styles.primary_button} text-xs`}
                onClick={() => setAdd(true)}
              >
                <LiaPlusSquareSolid size={15} />
                <span className="max-md:hidden">Request</span>
              </button>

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
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Status
                  </label>
                  <select
                    value={
                      Array.isArray(selectedStatus)
                        ? JSON.stringify(selectedStatus)
                        : selectedStatus
                    }
                    onChange={handleStatusChange}
                    className="text-[14px] px-[1rem] py-[0.2rem] border border-gray-400 rounded-[0.25rem] shadow-md"
                  >
                    <option value="All">
                      All Statuses ({expenseRequests?.pagination?.total})
                    </option>
                    <option value="Pending">
                      Pending ({expenseRequests?.totals?.pending})
                    </option>
                    <option value="Approved">
                      Approved ({expenseRequests?.totals?.approved})
                    </option>
                    <option value='["Delivered","Undelivered","Partially Received"]'>
                      Approved For Receiving (
                      {expenseRequests?.totals?.required_receipt})
                    </option>
                    <option value="Denied">
                      Denied ({expenseRequests?.totals?.denied})
                    </option>
                    <option value="Delivered">
                      Delivered ({expenseRequests?.totals?.delivered})
                    </option>
                    <option value="Undelivered">
                      Undelivered ({expenseRequests?.totals?.undelivered})
                    </option>
                    <option value="Partially Received">
                      Partially Received (
                      {expenseRequests?.totals?.partially_received})
                    </option>
                    <option value="Cancelled">
                      Called ({expenseRequests?.totals?.cancelled})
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
                <th className={`${styles.th} border`}>Receipt Required</th>
                <th className={`${styles.wide_tb_th} border`}>Created By</th>
                <th className={`${styles.wide_tb_th2} border`}>Created At</th>
                <th
                  className={`${styles.th} text-center border`}
                  hidden={user.firstname !== "Calculus"}
                >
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
                            [
                              "Approved",
                              "Undelivered",
                              "Delivered",
                              "Partially Received",
                            ].includes(item.status)
                              ? "bg-green-800"
                              : ["Denied", "Cancelled"].includes(
                                  item?.status
                                ) && "bg-red-600"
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
                      className={`${styles.td} border truncate-25 font-mono bg-gray-500 text-white`}
                      title={item?.supplier_id?.name}
                    >
                      {item?.supplier_id?.name ?? "-"}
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

                    <td className={`${styles.td} border`}>
                      <span className="flex items-center justify-center gap-4">
                        <button
                          className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer disabled:pointer-events-none disabled:border-yellow-200 disabled:text-yellow-200"
                          title="Edit"
                          onClick={() => handleEditPopUp(item)}
                          // disabled={item.status !== "Pending"}
                        >
                          <FaEdit size={14} className="" />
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

export default PurchaseOrderList;
