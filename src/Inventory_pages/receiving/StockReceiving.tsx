import { AiOutlineSearch } from "react-icons/ai";
import { Pagination, Select } from "antd";
import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { exportData2, formatDate4 } from "../../utils/helperFunction";
import EditModal from "../../utils/EditModal";
import EditStock from "../stock/EditStock";
import ReceiveItem from "./ReceiveItem";
import { useFetchReceivingLogQuery } from "../../redux/features/inventory/receive";
import ReceivedDetails from "./ReceivedDetails";
import { MdDownload } from "react-icons/md";
import { useFetchSuppliersQuery } from "@/redux/features/finance/suppliers";
import { PiExportBold } from "react-icons/pi";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
const { Option } = Select;

const StockReceiving = () => {
  PageTitle("Receive Logs | Inventory");

  const { privileges } = useSelector((state: RootState) => state.auth);


  const hasReceiveAccess = privileges?.includes("INVENTORY_RECEIVE_ITEMS_TO_STORES");


  
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [view, setView] = useState(false);
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [gr, setGr] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [supplier_id, setSupplier_id] = useState<any>("");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const statusFilter =
    selectedStatus === "All"
      ? ["Delivered", "Partially Received"]
      : [selectedStatus];

  const handleViewDetails = async (item) => {
    setView(true);
    setGr(item);
  };

  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const { data: receivingLogData, refetch } = useFetchReceivingLogQuery({
    page,
    limit,
    searchTerm,
    sortField: "createdAt",
    sortOrder: "desc",
    po_id: "",
    created_by: "",
    startDate,
    endDate,
    status: JSON.stringify(statusFilter),
    supplier_id: supplier_id?._id || "",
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

      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditStock}
          itemData={gr}
          refetch={refetch}
          big={true}
        />
      )}

      <h1 className="text-black font-bold px-4 mt-2 text-base uppercase">
        Received Stock Records / Receiving Logs
      </h1>

      <div className="bg-white mt-5 p-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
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
                  className={`${styles.primary_button} !py-2 text-xs`}
                  onClick={() => setAdd(true)}
                  hidden={!hasReceiveAccess}
                >
                  <LiaPlusSquareSolid size={15} />
                  <span className="max-md:hidden">Receive Item</span>
                </button>
                <button
                  className={`${styles.primary_button}`}
                  onClick={() =>
                    exportData2(
                      `inventory/catalog/delivery/download-csv-report?status=${JSON.stringify(
                      statusFilter
                    )}&startDate=${startDate}&endDate=${endDate}&supplier_id=${
                        supplier_id?._id || ""
                      }`,
                      `Receiving_history_report_${startDate}_${startDate}_${
                        supplier_id?.name || ""
                      }`,
                      "csv"
                    )
                  }
                >
                  <PiExportBold size={15} />
                  <span className="ml-2 max-md:hidden font-medium">Export</span>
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

          {/* Optional: Display current filters */}
          {(startDate || endDate || searchTerm) && (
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
                <th className={`${styles.wide_tb_th} border`}>PO NO REF</th>
                <th className={`${styles.wide_tb_th} border`}>Date</th>
                <th className={`${styles.wide_tb_th} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th} border`}>Received By</th>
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
                    title={item?.gr_no}
                  >
                    {item?.gr_no}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {item?.po_id?.po_no}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.createdAt}
                  >
                    {formatDate4(item?.createdAt)}
                  </td>

                  <td className={`${styles.td} border truncate-25`}>
                    {item?.supplier_id?.name}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.created_by &&
                      item?.created_by?.firstname +
                        " " +
                        item?.created_by?.lastname}
                  </td>

                  <td className={`${styles.td} border truncate-25`}>
                    {formatDate4(item?.updatedAt)}
                  </td>

                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.items[0]?.code?.stock_location}
                  >
                    {item?.po_id?.status}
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

export default StockReceiving;
