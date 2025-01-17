import { Modal, Pagination } from "antd";
import { useState } from "react";
import { AiOutlineSearch } from "react-icons/ai";
import { FaClipboardList, FaFileDownload, FaUserCircle } from "react-icons/fa";
import { PiExportBold } from "react-icons/pi";
import { styles } from "../../styles";
import { formatDate2, formatNumber } from "../../utils/helperFunction";
import { CiViewList } from "react-icons/ci";
import {
  useFetchPurchaseOrdersQuery,
  useFetchPurchaseRequestsWithoutPOsQuery,
} from "../../redux/features/p2p/procurements";
import CreateOrderPO from "./CreateOrderPO";
import PoDetails from "./PoDetails";
import OrderDetails from "../requisitions/OrderDetails";
import { BiSolidPurchaseTag } from "react-icons/bi";
import GeneratePO from "./GeneratePO";
import { company } from "../../utils/generalData";

const OrdersPOs = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const { data: unprocessed } = useFetchPurchaseRequestsWithoutPOsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    type: "Inventory",
    scope: "",
    status: "Approved",
  });

  const { data: processed } = useFetchPurchaseOrdersQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    type: "Inventory",
    scope: "",
    status: "",
  });

  const [activeTab, setActiveTab] = useState<string>("unprocessed");

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  return (
    <div className="px-4">
      <nav className=" shadow-sm font-bold">
        <div className="flex gap-4">
          <button
            className={`w-[200px] border-b-2 ${
              activeTab === "unprocessed" ? "border-green-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("unprocessed")}
          >
            Pending Purchase Orders {unprocessed?.pagination?.total}
          </button>
          <button
            className={`w-[200px] border-b-2 ${
              activeTab === "processed" ? "border-b-blue-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("processed")}
          >
            Created Purchase Orders {processed?.pagination?.total}
          </button>
        </div>
      </nav>

      {activeTab == "unprocessed" && <UnprocessedOrderRequest />}
      {activeTab == "processed" && <CreatedOrderPOs />}
    </div>
  );
};

const UnprocessedOrderRequest = () => {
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
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          {data?.data?.map((order) => (
            <div
              key={order._id}
              className="px-4 py-2 border shadow-sm flex justify-between items-center"
            >
              {/* Left Section */}
              <div className="flex gap-10">
                <div>
                  <span
                    className={`bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white `}
                  >
                    <FaClipboardList className="text-[12px]" />
                    {order?.po_req_no}
                  </span>
                  <p className="text-xs text-gray-600">
                    <span className="font-medium">Priority Level:</span>{" "}
                    {order.priority}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">
                    Due Date: {formatDate2(order?.due_date)}
                  </p>
                  <p className="text-xs text-gray-500">
                    Submitted: {formatDate2(order.createdAt)}
                  </p>
                </div>
              </div>

              {/* Center Section */}
              <div className="text-xs w-[40%]">
                <p className="truncate-60" title={order.description}>
                  <span className="font-medium">
                    Reason: {order?.description}
                  </span>
                </p>
                <p>
                  <span className="text-black font-medium">
                    Estimate Total: ${formatNumber(order?.total_amount)}
                  </span>{" "}
                  {order.department}
                </p>
              </div>

              {/* Right Section */}
              <div className="flex items-center gap-2">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1">
                    <FaUserCircle size={20} className="text-gray-700" />
                    <div className="flex flex-col">
                      <p className="text-xs text-gray-600">
                        <span className="font-bold">Requested By:</span>{" "}
                        {order?.created_by?.firstname +
                          " " +
                          order?.created_by?.lastname}{" "}
                      </p>
                      <p className="text-xs text-gray-600">
                        <span className="font-bold">Action By:</span>{" "}
                        {order?.validated_by &&
                          order?.validated_by?.firstname +
                            " " +
                            order?.validated_by?.lastname}{" "}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="">
                  <span className="flex items-center justify-center gap-4">
                    <span
                      className="border border-[#4caf50] text-[#4caf50] text-xs py-1 hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                      title="View Document"
                      onClick={() => handleViewDetails(order)}
                    >
                      <CiViewList size={14} /> Details
                    </span>
                    <span
                      className="border border-blue-400 text-blue-700 text-xs py-1 hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-blue-300 transition-all duration-300 cursor-pointer"
                      title="View Document"
                      onClick={() => handleCreatePO(order)}
                    >
                      <BiSolidPurchaseTag size={14} /> Create PO
                    </span>
                  </span>
                </div>
              </div>
            </div>
          ))}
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

const CreatedOrderPOs = () => {
  const [view, setView] = useState(false);
  const [po, setPO] = useState(false);
  const [order, setOrder] = useState({});
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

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
    status: "",
  });

  return (
    <div>
      {view && <PoDetails setOpen={setView} refetch={refetch} order={order} />}

      <Modal
        width={"90%"}
        open={po}
        onCancel={handleDownloadPOClose}
        footer={null}
      >
        <GeneratePO data={order} company={company} />
      </Modal>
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
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          {data?.data?.map((order) => (
            <div
              onClick={() => handleViewDetails(order)}
              key={order._id}
              title="Click to see details"
              className="px-4 py-2 border shadow-sm flex justify-between items-center cursor-pointer"
            >
              {/* Left Section */}
              <div className="flex gap-10">
                <div>
                  <span className="bg-green-700 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white ">
                    <FaClipboardList className="text-[12px]" />
                    {order?.po_no}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500">
                    Due Date: {formatDate2(order?.due_date)}
                  </p>
                  <p className="text-xs text-gray-500">
                    Submitted: {formatDate2(order.createdAt)}
                  </p>
                </div>
              </div>

              {/* Center Section */}
              <div className="text-xs w-[40%]">
                <p>
                  <span className="font-medium">Supplier:</span>{" "}
                  {order?.supplier_id?.name}
                </p>
                <p className="text-black font-bold">
                  <span className="font-medium">Total Cost:</span> ${" "}
                  {formatNumber(order.total_amount)}
                </p>
              </div>

              {/* Right Section */}
              <div className="flex items-center gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs"> Purchased By</span>
                  <div className="flex items-center gap-1">
                    <FaUserCircle size={20} className="text-gray-700" />
                    <p className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {order.created_by?.firstname +
                        " " +
                        order.created_by.lastname}
                    </p>
                  </div>
                </div>
                <div className="">
                  <span className="flex items-center justify-center gap-4">
                    <span
                      className="border border-[#4caf50] text-[#4caf50] text-xs py-1 hover:text-[white] hidden justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                      title="View Document"
                      onClick={() => handleViewDetails(order)}
                    >
                      <CiViewList size={14} /> Details
                    </span>
                    <span
                      className="border border-blue-500 text-blue-600 text-xs py-1 hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-blue-500 transition-all duration-300 cursor-pointer"
                      title="View Document"
                      onClick={() => handleDownloadPO(order)}
                    >
                      <FaFileDownload size={14} />
                    </span>
                  </span>
                </div>
              </div>
            </div>
          ))}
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
