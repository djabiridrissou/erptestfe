import { Modal, Pagination, Select } from "antd";
import { useEffect, useState } from "react";
import { AiOutlineSearch } from "react-icons/ai";
import {
  FaClipboardList,
  FaFileDownload,
  FaTimesCircle,
  FaUserCircle,
} from "react-icons/fa";
import { PiExportBold } from "react-icons/pi";
import { styles } from "../../styles";
import {
  exportData2,
  formatDate2,
  formatDate4,
  formatNumber,
} from "../../utils/helperFunction";
import { CiViewList } from "react-icons/ci";
import {
  useFetchPurchaseOrdersQuery,
  useFetchPurchaseRequestsWithoutPOsQuery,
  useCancelPOMutation,
} from "../../redux/features/p2p/procurements";
import CreateOrderPO from "./CreateOrderPO";
import PoDetails from "./PoDetails";
import OrderDetails from "./OrderDetails";
import { BiSolidPurchaseTag } from "react-icons/bi";
import GeneratePO from "./GeneratePO";
import { company } from "../../utils/generalData";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import PurchaseOrderPreview from "./PurchaseOrderPreview";
import { useFetchSuppliersQuery } from "@/redux/features/finance/suppliers";
import Swal from "sweetalert2";
const { Option } = Select;

const OrdersPOs = () => {
  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const { privileges } = useSelector((state: RootState) => state.auth);

  const hasPoEvaluation = privileges?.includes("P2P_PURCHASE_ORDER_EVALUATION");

  const hasPoCreation = privileges?.includes("P2P_PURCHASE_ORDER_CREATION");

  const { data: unprocessed } = useFetchPurchaseRequestsWithoutPOsQuery({
    page: 1,
    limit: 1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
    type: "Inventory",
    scope: "",
    status: "Approved",
  });

  const { data: processed } = useFetchPurchaseOrdersQuery({
    page: 1,
    limit: 1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
    type: "Inventory",
    scope: "",
    status: JSON.stringify(["Pending"]),
    startDate: "",
    endDate: "",
    supplier_id: "",
  });

  const { data: approved } = useFetchPurchaseOrdersQuery({
    page: 1,
    limit: 1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
    type: "Inventory",
    scope: "",
    status: JSON.stringify(["Delivered", "Undelivered", "Partially Received"]),
    startDate: "",
    endDate: "",
    supplier_id: "",
  });

  const { data: rejected } = useFetchPurchaseOrdersQuery({
    page: 1,
    limit: 1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
    type: "Inventory",
    scope: "",
    status: JSON.stringify(["Rejected"]),
    startDate: "",
    endDate: "",
    supplier_id: "",
  });

  const { data: cancelled } = useFetchPurchaseOrdersQuery({
    page: 1,
    limit: 1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
    type: "Inventory",
    scope: "",
    status: JSON.stringify(["Cancelled"]),
    startDate: "",
    endDate: "",
    supplier_id: "",
  });

  const [activeTab, setActiveTab] = useState(
    localStorage.getItem("activeTab") || "unprocessed"
  );

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);

    return () => {
      localStorage.removeItem("activeTab");
    };
  }, [activeTab]);

  return (
    <div className="px-4">
      <nav className=" shadow-sm font-bold">
        <div className="flex gap-4">
          <button
            className={`w-[200px] border-b-2 ${
              activeTab === "unprocessed" ? "border-green-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("unprocessed")}
            hidden={!hasPoCreation}
          >
            Pending Purchase Orders {unprocessed?.pagination?.total}
          </button>
          <button
            className={`w-[200px] border-b-2 ${
              activeTab === "processed" ? "border-b-blue-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("processed")}
            hidden={!hasPoEvaluation}
          >
            PO Evaluation {processed?.pagination?.total}
          </button>
          <button
            className={`w-[200px] border-b-2 ${
              activeTab === "approved" ? "border-b-blue-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("approved")}
          >
            Approved POs {approved?.pagination?.total}
          </button>
          <button
            className={`w-[200px] border-b-2 ${
              activeTab === "rejected" ? "border-b-blue-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("rejected")}
          >
            Rejected POs {rejected?.pagination?.total}
          </button>
          <button
            className={`w-[200px] border-b-2 ${
              activeTab === "cancelled" ? "border-b-blue-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("cancelled")}
          >
            Cancelled POs {cancelled?.pagination?.total}
          </button>
        </div>
      </nav>

      {activeTab == "unprocessed" && (
        <UnprocessedOrderRequest suppliersData={suppliersData} />
      )}
      {activeTab == "processed" && (
        <CreatedOrderPOs suppliersData={suppliersData} />
      )}
      {activeTab == "approved" && (
        <ApprovedOrderPOs suppliersData={suppliersData} />
      )}
      {activeTab == "rejected" && (
        <RejectedOrderPOs suppliersData={suppliersData} />
      )}

      {activeTab == "cancelled" && (
        <CancelledOrderPOs suppliersData={suppliersData} />
      )}
    </div>
  );
};

const UnprocessedOrderRequest = ({ suppliersData }) => {
  const [view, setView] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [order, setOrder] = useState({});
  const [createPO, setCreatePO] = useState(false);

  const handleViewDetails = async (order) => {
    setView(true);
    setOrder(order);
  };

  const handleCreatePO = async (order) => {
    setCreatePO(true);
    setOrder(order);
  };

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, refetch } = useFetchPurchaseRequestsWithoutPOsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    type: "Inventory",
    scope: "",
    status: "Approved",
  });

  return (
    <div>
      {view && (
        <OrderDetails setOpen={setView} refetch={refetch} order={order} />
      )}

      {createPO && (
        <CreateOrderPO setOpen={setCreatePO} refetch={refetch} order={order} />
      )}

      <main className="bg-white p-2">
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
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
              className={`w-full px-[1rem] border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#39afd1] focus:border-transparent transition duration-200`}
            />
            <AiOutlineSearch
              size={18}
              className="absolute right-3 top-[50%] transform -translate-y-1/2 text-gray-500"
            />
          </div>

          <div className="hidden items-center gap-2">
            <button
              className={`${styles.primary_button}`}
              // onClick={() => exportData("employees/export", "Employee_list")}
            >
              <PiExportBold size={15} />
              <span className="ml-2 max-md:hidden font-medium">Export</span>
            </button>
          </div>
        </div>
        <hr />

        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>#</th>
                <th className={`${styles.wide_tb_th2} border`}>Request No.</th>
                <th className={`${styles.wide_tb_th2} border`}>
                  Priority Level
                </th>
                <th className={`${styles.wide_tb_th2} border`}>
                  Submitted Date
                </th>
                <th className={`${styles.wide_tb_th2} border`}>Due Date</th>
                <th className={`${styles.wide_tb_th2} border`}>Requested By</th>
                <th className={`${styles.wide_tb_th2} border`}>Approved By</th>
                <th className={`${styles.th} text-center border`}>Action</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {data?.data && data?.data?.length ? (
                data?.data?.map((order, index) => (
                  <tr
                    title="Click to view details"
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td className={`${styles.td} border`}>
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.po_req_no}
                    >
                      <span className="flex items-center gap-4">
                        <span
                          className={`$
                          bg-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center border`}
                        >
                          <FaClipboardList className="text-[12px]" />
                          {order?.po_req_no}
                        </span>
                      </span>
                    </td>

                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.priority}
                    >
                      {order?.priority}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.createdAt}
                    >
                      {formatDate2(order?.createdAt)}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.due_date}
                    >
                      {formatDate2(order?.due_date)}
                    </td>

                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                    >
                      {order?.created_by?.firstname +
                        " " +
                        order?.created_by?.lastname}
                    </td>

                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                    >
                      {order?.validated_by &&
                        order?.validated_by?.firstname +
                          " " +
                          order?.validated_by?.lastname}
                    </td>
                    <td className={`${styles.td} border truncate-25`}>
                      <span className="flex items-center gap-4">
                        <span
                          className={`${"bg-blue-700"} bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white cursor-pointer`}
                          title="Create Purchase Order"
                          onClick={() => handleCreatePO(order)}
                        >
                          [Create PO]
                        </span>
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    className="text-center py-4 text-red-500 font-bold"
                    colSpan={9}
                  >
                    No data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={data?.pagination && data?.pagination?.total}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </main>
    </div>
  );
};

const CreatedOrderPOs = ({ suppliersData }) => {
  const [view, setView] = useState(false);
  const [po, setPO] = useState(false);
  const [order, setOrder] = useState({});
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [supplier_id, setSupplier_id] = useState<any>("");
  const [selectedStatus, setSelectedStatus] = useState("Pending");

  const statusFilter =
    selectedStatus === "All"
      ? ["Delivered", "Undelivered", "Partially Received"]
      : [selectedStatus];

  const handleViewDetails = async (order) => {
    setView(true);
    setOrder(order);
  };

  const handleDownloadPO = async (order) => {
    setPO(true);
    setOrder(order);
  };

  const handleDownloadPOClose = async (order) => {
    setPO(false);
    setOrder({});
  };

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, refetch } = useFetchPurchaseOrdersQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    type: "Inventory",
    scope: "",
    status: "Pending",
    supplier_id: supplier_id?._id || "",
    startDate,
    endDate,
  });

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
    <div>
      {view && <PoDetails setOpen={setView} refetch={refetch} order={order} />}

      <Modal
        width={"90%"}
        open={po}
        onCancel={handleDownloadPOClose}
        footer={null}
      >
        {/* <GeneratePO data={order} company={company} /> */}
        <PurchaseOrderPreview data={order} company={company} />
      </Modal>
      <main className="bg-white p-2">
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
            <div className="items-center gap-2">
              <button
                className={`${styles.primary_button}`}
                onClick={() =>
                  exportData2(
                    `inventory/catalog/purchase/download-csv-report?status=${JSON.stringify(
                      statusFilter
                    )}&startDate=${startDate}&endDate=${endDate}&supplier_id=${
                      supplier_id?._id || ""
                    }`,
                    `purchase_orders_pending_evaluation_${startDate}_${startDate}_${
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
        <hr />

        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>#</th>
                <th className={`${styles.wide_tb_th2} border`}>PO NO.</th>
                <th className={`${styles.wide_tb_th2} border`}>Purchased By</th>
                <th className={`${styles.wide_tb_th2} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th2} border`}>PO Date</th>
                <th className={`${styles.wide_tb_th2} border`}>Due Date</th>
                <th className={`${styles.th} text-center border`}>Action</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {data?.data && data?.data?.length ? (
                data?.data?.map((order, index) => (
                  <tr
                    title="Click to view details"
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td className={`${styles.td} border`}>
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.po_no}
                    >
                      <span className="flex items-center gap-4">
                        <span className="bg-amber-600 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white ">
                          <FaClipboardList className="text-[12px]" />
                          {order?.po_no}
                        </span>
                      </span>
                    </td>

                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order?.created_by?.lastname}
                    >
                      {order.created_by?.firstname +
                        " " +
                        order.created_by.lastname}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order?.supplier_id?.name}
                    >
                      {order?.supplier_id?.name}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.createdAt}
                    >
                      {formatDate2(order?.createdAt)}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.due_date}
                    >
                      {formatDate2(order?.due_date)}
                    </td>

                    <td className={`${styles.td} border truncate-25`}>
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className={`bg-blue-700 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white cursor-pointer`}
                          title="P0"
                          onClick={() => handleDownloadPO(order)}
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
                  <td
                    className="text-center py-4 text-red-500 font-bold"
                    colSpan={9}
                  >
                    No data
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
            total={data?.pagination && data?.pagination?.total}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </main>

      {/* <GeneratePO data={order} company={company} /> */}
    </div>
  );
};

const ApprovedOrderPOs = ({ suppliersData }) => {
  const [view, setView] = useState(false);
  const [po, setPO] = useState(false);
  const [order, setOrder] = useState({});
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [supplier_id, setSupplier_id] = useState<any>("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const statusFilter =
    selectedStatus === "All"
      ? ["Delivered", "Undelivered", "Partially Received"]
      : [selectedStatus];

  const handleViewDetails = async (order) => {
    setView(true);
    setOrder(order);
  };

  const handleDownloadPO = async (order) => {
    setPO(true);
    setOrder(order);
  };

  const handleDownloadPOClose = async (order) => {
    setPO(false);
    setOrder({});
  };

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, refetch } = useFetchPurchaseOrdersQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    type: "Inventory",
    scope: "",
    // status: JSON.stringify(["Delivered", "Undelivered", "Partially Received"]),
    status: JSON.stringify(statusFilter),
    supplier_id: supplier_id?._id || "",
    startDate,
    endDate,
  });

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
    useCancelPOMutation();

  const handleCancelPO = async (order) => {
    const { value: notes } = await Swal.fire({
      title: "Cancel Purchase Order",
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
    <div>
      {view && <PoDetails setOpen={setView} refetch={refetch} order={order} />}

      <Modal
        width={"90%"}
        open={po}
        onCancel={handleDownloadPOClose}
        footer={null}
      >
        {/* <GeneratePO data={order} company={company} /> */}
        <PurchaseOrderPreview data={order} company={company} />
      </Modal>

      <main className="bg-white p-2">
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
            <div className="items-center gap-2">
              <button
                className={`${styles.primary_button}`}
                onClick={() =>
                  exportData2(
                    `inventory/catalog/purchase/download-csv-report?status=${JSON.stringify(
                      statusFilter
                    )}&startDate=${startDate}&endDate=${endDate}&supplier_id=${
                      supplier_id?._id || ""
                    }`,
                    `Approved_purchase_orders_${startDate}_${startDate}_${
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

        <hr />

        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>#</th>
                <th className={`${styles.wide_tb_th2} border`}>PO NO.</th>
                <th className={`${styles.wide_tb_th2} border`}>Purchased By</th>
                <th className={`${styles.wide_tb_th2} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th2} border`}>PO Date</th>
                <th className={`${styles.wide_tb_th2} border`}>Due Date</th>
                <th className={`${styles.wide_tb_th2} border`}>Status</th>
                <th className={`${styles.th} text-center border`}>Action</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {data?.data && data?.data?.length ? (
                data?.data?.map((order, index) => (
                  <tr
                    title="Click to view details"
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td className={`${styles.td} border`}>
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.po_no}
                    >
                      <span className="flex items-center gap-4">
                        <span className="bg-green-700 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white ">
                          <FaClipboardList className="text-[12px]" />
                          {order?.po_no}
                        </span>
                      </span>
                    </td>

                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order?.created_by?.lastname}
                    >
                      {order.created_by?.firstname +
                        " " +
                        order.created_by.lastname}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25 font-mono bg-gray-500 text-white`}
                      title={order?.supplier_id?.name}
                    >
                      {order?.supplier_id?.name}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.createdAt}
                    >
                      {formatDate2(order?.createdAt)}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.due_date}
                    >
                      {formatDate2(order?.due_date)}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border font-bold`}
                      title={order?.status}
                    >
                      {order?.status}
                    </td>
                    <td className={`${styles.td} border truncate-25`}>
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className={`bg-blue-700 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white cursor-pointer`}
                          title="P0"
                          onClick={() => handleDownloadPO(order)}
                        >
                          <FaFileDownload size={14} />
                          PO
                        </span>

                        <button
                          className={`px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white
    ${
      ["Delivered", "Partially Received"].includes(order.status)
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-red-600 hover:bg-red-500 cursor-pointer"
    }`}
                          title={
                            ["Delivered", "Partially Received"].includes(
                              order.status
                            )
                              ? "PO already partially received or delivered"
                              : "Cancel PO"
                          }
                          onClick={
                            !["Delivered", "Partially Received"].includes(
                              order.status
                            )
                              ? () => handleCancelPO(order)
                              : undefined
                          }
                          disabled={[
                            "Delivered",
                            "Partially Received",
                          ].includes(order.status)}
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
                  <td
                    className="text-center py-4 text-red-500 font-bold"
                    colSpan={9}
                  >
                    No data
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
            total={data?.pagination && data?.pagination?.total}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </main>

      {/* <GeneratePO data={order} company={company} /> */}
    </div>
  );
};

const RejectedOrderPOs = ({ suppliersData }) => {
  const [view, setView] = useState(false);
  const [po, setPO] = useState(false);
  const [order, setOrder] = useState({});
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [supplier_id, setSupplier_id] = useState<any>("");
  const [selectedStatus, setSelectedStatus] = useState("Rejected");

  const statusFilter =
    selectedStatus === "All"
      ? ["Delivered", "Undelivered", "Partially Received"]
      : [selectedStatus];

  const handleViewDetails = async (order) => {
    setView(true);
    setOrder(order);
  };

  const handleDownloadPO = async (order) => {
    setPO(true);
    setOrder(order);
  };

  const handleDownloadPOClose = async (order) => {
    setPO(false);
    setOrder({});
  };

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, refetch } = useFetchPurchaseOrdersQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    type: "Inventory",
    scope: "",
    status: JSON.stringify(statusFilter),
    supplier_id: supplier_id?._id || "",
    startDate: "",
    endDate: "",
  });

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
    <div>
      {view && <PoDetails setOpen={setView} refetch={refetch} order={order} />}

      <Modal
        width={"90%"}
        open={po}
        onCancel={handleDownloadPOClose}
        footer={null}
      >
        {/* <GeneratePO data={order} company={company} /> */}
        <PurchaseOrderPreview data={order} company={company} />
      </Modal>
      <main className="bg-white p-2">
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
            <div className="items-center gap-2">
              <button
                className={`${styles.primary_button}`}
                onClick={() =>
                  exportData2(
                    `inventory/catalog/purchase/download-csv-report?status=${JSON.stringify(
                      statusFilter
                    )}&startDate=${startDate}&endDate=${endDate}&supplier_id=${
                      supplier_id?._id || ""
                    }`,
                    `Rejected_purchase_orders_${startDate}_${startDate}_${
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
        <hr />

        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>#</th>
                <th className={`${styles.wide_tb_th2} border`}>PO NO.</th>
                <th className={`${styles.wide_tb_th2} border`}>Purchased By</th>
                <th className={`${styles.wide_tb_th2} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th2} border`}>PO Date</th>
                <th className={`${styles.wide_tb_th2} border`}>Due Date</th>
                <th className={`${styles.th} text-center border`}>Action</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {data?.data && data?.data?.length ? (
                data?.data?.map((order, index) => (
                  <tr
                    title="Click to view details"
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td className={`${styles.td} border`}>
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.po_no}
                    >
                      <span className="flex items-center gap-4">
                        <span className="bg-red-700 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white ">
                          <FaClipboardList className="text-[12px]" />
                          {order?.po_no}
                        </span>
                      </span>
                    </td>

                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order?.created_by?.lastname}
                    >
                      {order.created_by?.firstname +
                        " " +
                        order.created_by.lastname}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order?.supplier_id?.name}
                    >
                      {order?.supplier_id?.name}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.createdAt}
                    >
                      {formatDate2(order?.createdAt)}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.due_date}
                    >
                      {formatDate2(order?.due_date)}
                    </td>

                    <td className={`${styles.td} border truncate-25`}>
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className={`bg-blue-700 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white cursor-pointer`}
                          title="P0"
                          onClick={() => handleDownloadPO(order)}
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
                  <td
                    className="text-center py-4 text-red-500 font-bold"
                    colSpan={9}
                  >
                    No data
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
            total={data?.pagination && data?.pagination?.total}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </main>

      {/* <GeneratePO data={order} company={company} /> */}
    </div>
  );
};

const CancelledOrderPOs = ({ suppliersData }) => {
  const [view, setView] = useState(false);
  const [po, setPO] = useState(false);
  const [order, setOrder] = useState({});
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [supplier_id, setSupplier_id] = useState<any>("");
  const [selectedStatus, setSelectedStatus] = useState("Cancelled");

  const statusFilter =
    selectedStatus === "All"
      ? ["Delivered", "Undelivered", "Partially Received"]
      : [selectedStatus];

  const handleViewDetails = async (order) => {
    setView(true);
    setOrder(order);
  };

  const handleDownloadPO = async (order) => {
    setPO(true);
    setOrder(order);
  };

  const handleDownloadPOClose = async (order) => {
    setPO(false);
    setOrder({});
  };

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, refetch } = useFetchPurchaseOrdersQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    type: "Inventory",
    scope: "",
    status: JSON.stringify(statusFilter),
    supplier_id: supplier_id?._id || "",
    startDate: "",
    endDate: "",
  });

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
    <div>
      {view && <PoDetails setOpen={setView} refetch={refetch} order={order} />}

      <Modal
        width={"90%"}
        open={po}
        onCancel={handleDownloadPOClose}
        footer={null}
      >
        {/* <GeneratePO data={order} company={company} /> */}
        <PurchaseOrderPreview data={order} company={company} />
      </Modal>
      <main className="bg-white p-2">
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
            <div className="items-center gap-2">
              <button
                className={`${styles.primary_button}`}
                onClick={() =>
                  exportData2(
                    `inventory/catalog/purchase/download-csv-report?status=${JSON.stringify(
                      statusFilter
                    )}&startDate=${startDate}&endDate=${endDate}&supplier_id=${
                      supplier_id?._id || ""
                    }`,
                    `Cancelled_purchase_orders_${startDate}_${startDate}_${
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
        <hr />

        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>#</th>
                <th className={`${styles.wide_tb_th2} border`}>PO NO.</th>
                <th className={`${styles.wide_tb_th2} border`}>Purchased By</th>
                <th className={`${styles.wide_tb_th2} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th2} border`}>PO Date</th>
                <th className={`${styles.wide_tb_th2} border`}>Due Date</th>
                <th className={`${styles.wide_tb_th2} border`}>
                  Cancelled Date
                </th>
                <th className={`${styles.wide_tb_th2} border`}>Reason</th>
                <th className={`${styles.th} text-center border`}>Action</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {data?.data && data?.data?.length ? (
                data?.data?.map((order, index) => (
                  <tr
                    title="Click to view details"
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td className={`${styles.td} border`}>
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.po_no}
                    >
                      <span className="flex items-center gap-4">
                        <span className="bg-red-700 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white ">
                          <FaClipboardList className="text-[12px]" />
                          {order?.po_no}
                        </span>
                      </span>
                    </td>

                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order?.created_by?.lastname}
                    >
                      {order.created_by?.firstname +
                        " " +
                        order.created_by.lastname}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25 font-mono bg-gray-500 text-white`}
                      title={order?.supplier_id?.name}
                    >
                      {order?.supplier_id?.name}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.createdAt}
                    >
                      {formatDate2(order?.createdAt)}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.due_date}
                    >
                      {formatDate2(order?.due_date)}
                    </td>

                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.updatedAt}
                    >
                      {formatDate4(order?.updatedAt)}
                    </td>

                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25 font-mono`}
                      title={order?.notes}
                    >
                      {order?.notes}
                    </td>

                    <td className={`${styles.td} border truncate-25`}>
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className={`bg-blue-700 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white cursor-pointer`}
                          title="P0"
                          onClick={() => handleDownloadPO(order)}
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
                  <td
                    className="text-center py-4 text-red-500 font-bold"
                    colSpan={9}
                  >
                    No data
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
            total={data?.pagination && data?.pagination?.total}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </main>

      {/* <GeneratePO data={order} company={company} /> */}
    </div>
  );
};
export default OrdersPOs;
