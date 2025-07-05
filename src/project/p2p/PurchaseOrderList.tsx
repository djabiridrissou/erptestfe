import { FaClipboardList, FaEdit } from "react-icons/fa";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useEffect, useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { useDeleteStockItemMutation } from "../../redux/features/inventory/stock";
import { formatDate2, formatNumber } from "../../utils/helperFunction";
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

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const handleEditPopUp = (expense: any) => {
    setExpense(expense);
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
    project_id,
    status: JSON.stringify(statusFilter),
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
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <section className="flex gap-5">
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
              </select>
            </div>
          </section>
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
          <div className="flex items-center gap-2">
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

                    <td
                      className={`${styles.td} border`}
                      hidden={user.firstname !== "Calculus"}
                    >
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

export default PurchaseOrderList;
