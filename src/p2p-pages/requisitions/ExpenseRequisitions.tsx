import { FaFileDownload, FaUserCircle } from "react-icons/fa";
import { FiPlus } from "react-icons/fi";
import { PiExportBold } from "react-icons/pi";
import { useFetchPurchaseRequestsQuery } from "../../redux/features/catalog/requisitons";
import { formatDate2, formatNumber } from "../../utils/helperFunction";
import { CiViewList } from "react-icons/ci";

import { FaClipboardList, FaEdit } from "react-icons/fa";
import { AiOutlineSearch } from "react-icons/ai";
import { Modal, Pagination } from "antd";
import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import EditModal from "../../utils/EditModal";
import EditStock from "../../Inventory_pages/stock/EditStock";
import CreateExpenseRequest from "./CreateExpenseRequest";
import { useFetchAllRequisitionsQuery } from "../../redux/features/finance/requisitions";
import { useParams } from "react-router-dom";
import ExpenseDetails from "./ExpenseDetails";
import { company } from "../../utils/generalData";
import GenerateExpensePO from "./GenerateExpensePO";

const ExpenseRequisitions = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const { data } = useFetchAllRequisitionsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    project_id: "",
    status: "",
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
          </div>
        </nav>

        {activeTab == "all" && <AllExpenseRequisitions />}
        {activeTab == "pending" && <PendingExpenseRequisitions />}
        {activeTab == "approved" && <ApprovedExpenseRequisitions />}
        {activeTab == "approved_for_receiving" && (
          <ApprovedForRecevingExpenseRequisitions />
        )}
        {activeTab == "denied" && <DeniedExpenseRequisitions />}
      </div>
    </main>
  );
};

const AllExpenseRequisitions = () => {
  PageTitle("All Expense Requests | P2P");

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedStatus, setSelectedStatus] = useState("All");


  const statusFilter =
    selectedStatus === "All"
      ? ["Pending", "Approved","Denied","Delivered", "Undelivered", "Partially Received"]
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
  });

  const handleChangePage = (page: any) => {
    setPage(page);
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
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-1 items-center">
            <span className="max-md:hidden">Shows</span>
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
           {/* --- Status filter dropdown --- */}
           <div className="flex gap-2 items-center">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="text-[14px] px-[1rem] py-[0.2rem] border border-gray-400 rounded-[0.25rem] shadow-md"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Denied">Denied</option>
              <option value="Delivered">Delivered</option>
              <option value="Undelivered">Undelivered</option>
              <option value="Partially Received">Partially Received</option>
            </select>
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
          <div className="items-center gap-2 hidden">
            <button
              className={`${styles.primary_button} text-xs`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Request</span>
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

const ApprovedExpenseRequisitions = () => {
  PageTitle("Approved Expense Requests | P2P");

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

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
    status: JSON.stringify(["Approved"]),
  });

  const handleChangePage = (page: any) => {
    setPage(page);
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
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-1 items-center">
            <span className="max-md:hidden">Shows</span>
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
          <div className="items-center gap-2 hidden">
            <button
              className={`${styles.primary_button} text-xs`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Request</span>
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

const ApprovedForRecevingExpenseRequisitions = () => {
  PageTitle("Approved For Receiving Requests | P2P");

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedStatus, setSelectedStatus] = useState("All");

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
  });

  const handleChangePage = (page: any) => {
    setPage(page);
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
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-1 items-center">
            <span className="max-md:hidden">Shows</span>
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

          {/* --- Status filter dropdown --- */}
          <div className="flex gap-2 items-center">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="text-[14px] px-[1rem] py-[0.2rem] border border-gray-400 rounded-[0.25rem] shadow-md"
            >
              <option value="All">All Statuses</option>
              <option value="Delivered">Delivered</option>
              <option value="Undelivered">Undelivered</option>
              <option value="Partially Received">Partially Received</option>
            </select>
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
          <div className="items-center gap-2 hidden">
            <button
              className={`${styles.primary_button} text-xs`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Request</span>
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

const PendingExpenseRequisitions = () => {
  PageTitle("Pending Expense Requests | P2P");

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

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
    status: JSON.stringify(["Pending"]),
  });

  const handleChangePage = (page: any) => {
    setPage(page);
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
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-1 items-center">
            <span className="max-md:hidden">Shows</span>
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
              className={`${styles.primary_button} text-xs`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Request</span>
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

const DeniedExpenseRequisitions = () => {
  PageTitle("Denied Expense Requests | P2P");

  const [view, setView] = useState(false);
  const [expense, setExpense] = useState({});

  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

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
    status: JSON.stringify(["Denied"]),
  });

  const handleChangePage = (page: any) => {
    setPage(page);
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
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-1 items-center">
            <span className="max-md:hidden">Shows</span>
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
              className={`${styles.primary_button} text-xs`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Request</span>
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
export default ExpenseRequisitions;
