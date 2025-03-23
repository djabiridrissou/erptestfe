import { Pagination } from "antd";
import { useEffect, useState } from "react";
import { AiOutlineSearch } from "react-icons/ai";
import { FaClipboardList } from "react-icons/fa";
import { styles } from "../../styles";
import {
  formatDate2,
  formatDate4,
  formatNumber,
} from "../../utils/helperFunction";
import OrderDetails from "./OrderDetails";
import { useFetchPurchaseRequestsWithoutRFQsQuery } from "../../redux/features/p2p/procurements";
import AttachRFQ from "./AttachRFQ";
import { useFetchPRWithRFQQuery } from "../../redux/features/p2p/rfq";
import RFQDeatails from "./RFQDeatails";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";

const RequestsWithoutRFQ = () => {
  const { privileges } = useSelector((state: RootState) => state.auth);

  const hasP2P_AttachRFQAccess = privileges?.includes("P2P_RFQ_ATTACHMENT");
  const hasP2P_EvaluateRFQAccess = privileges?.includes("P2P_RFQ_EVALUATION");

  const [activeTab, setActiveTab] = useState(
    localStorage.getItem("activeTab") || "pending"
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
            className={`w-[130px] border-b-2 ${
              activeTab === "pending" ? "border-b-amber-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("pending")}
            hidden={!hasP2P_AttachRFQAccess}
          >
            Pending RFQs{" "}
          </button>
          <button
            className={`w-[200px] border-b-2 ${
              activeTab === "evaluation" ? "border-b-green-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("evaluation")}
            hidden={!hasP2P_EvaluateRFQAccess}
          >
            RFQ Response Evaluation
          </button>
        </div>
      </nav>

      {activeTab == "pending" && <PendingRFQs />}
      {activeTab == "evaluation" && <RFQEvaluation />}
    </div>
  );
};

const PendingRFQs = () => {
  const [add, setAdd] = useState(false);
  const [view, setView] = useState(false);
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

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, refetch } = useFetchPurchaseRequestsWithoutRFQsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    type: "Inventory",
    scope: "",
    status: "",
  });

  const handleAttachRFQ = async (order) => {
    setAdd(true);
    setOrder(order);
  };

  return (
    <div>
      {view && (
        <OrderDetails setOpen={setView} refetch={refetch} order={order} />
      )}

      {add && <AttachRFQ setOpen={setAdd} refetch={refetch} order={order} />}

      <div className="bg-white mt-5 p-2">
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
        </div>
        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>#</th>
                <th className={`${styles.wide_tb_th2} border`}>Request No.</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Item Description
                </th>
                <th className={`${styles.wide_tb_th2} border`}>
                  Priority Level
                </th>
                <th className={`${styles.wide_tb_th2} border`}>Due Date</th>
                <th className={`${styles.wide_tb_th2} border text-right`}>
                  Estimated Total ($)
                </th>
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
                            
                          bg--400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center border`}
                        >
                          <FaClipboardList className="text-[12px]" />
                          {order?.po_req_no}
                        </span>
                      </span>
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order?.items[0]?.product_id?.description}
                    >
                      {order?.items[0]?.product_id?.description}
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
                      title={order.due_date}
                    >
                      {formatDate2(order?.due_date)}
                    </td>

                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border text-right font-bold truncate-25`}
                    >
                      {formatNumber(order?.total_amount)}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.status}
                    >
                      {order?.validated_by &&
                        order?.validated_by?.firstname +
                          " " +
                          order?.validated_by?.lastname}{" "}
                    </td>
                    <td className={`${styles.td} border truncate-25`}>
                      <span className="flex items-center gap-4">
                        <span
                          className={`${"bg-blue-700"} bg-amber-400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center text-white cursor-pointer`}
                          title="View Document"
                          onClick={() => handleAttachRFQ(order)}
                        >
                          [Attach RFQs]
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
            total={data?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </div>
  );
};

const RFQEvaluation = () => {
  const [view, setView] = useState(false);
  const [order, setOrder] = useState({});
  const [add, setAdd] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const handleViewDetails = async (order) => {
    setView(true);
    setOrder(order);
  };

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, refetch } = useFetchPRWithRFQQuery({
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
      {view && (
        <RFQDeatails setOpen={setView} refetch={refetch} order={order} />
      )}

      <div className="bg-white mt-5 p-2">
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
        </div>
        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>#</th>
                <th className={`${styles.wide_tb_th2} border`}>Request No.</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Item Description
                </th>
                <th className={`${styles.wide_tb_th2} border`}>
                  Priority Level
                </th>
                <th className={`${styles.wide_tb_th2} border`}>Due Date</th>
                <th className={`${styles.wide_tb_th2} border`}>Created At</th>
                <th className={`${styles.wide_tb_th2} border`}>Updated At</th>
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
                          className={`${
                            order?.is_finalized && "bg-green-700 text-white"
                          }
                            
                          bg--400 px-3 py-1 text-[12px] font-semibold rounded flex gap-1 items-center justify-center border`}
                        >
                          <FaClipboardList className="text-[12px]" />
                          {order?.po_req_no}
                        </span>
                      </span>
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={
                        order?.po_req_id?.items[0]?.product_id?.description
                      }
                    >
                      {order?.po_req_id?.items[0]?.product_id?.description}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.po_req_id.priority}
                    >
                      {order?.po_req_id?.priority}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.po_req_id?.due_date}
                    >
                      {formatDate2(order?.po_req_id?.due_date)}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.createdAt}
                    >
                      {formatDate4(order?.createdAt)}
                    </td>
                    <td
                      onClick={() => handleViewDetails(order)}
                      className={`${styles.td} border truncate-25`}
                      title={order.updatedAt}
                    >
                      {formatDate4(order?.updatedAt)}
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
            total={data?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </div>
  );
};

export default RequestsWithoutRFQ;
