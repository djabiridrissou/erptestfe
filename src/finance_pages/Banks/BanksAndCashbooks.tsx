import { Modal, Pagination } from "antd";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { FaBook, FaEdit } from "react-icons/fa";
import { styles } from "../../styles";
import { formatDate2, formatNumber } from "../../utils/helperFunction";
import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import {
  useFetchAllBankAccountsAndAssociatedCashbookQuery,
  useFetchCasbookDataQuery,
} from "../../redux/features/finance/banks";
import CreateAccount from "./CreateAccount";
import { parseDate } from "../../utils/generalData";

const BanksAndCashbooks = () => {
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setField] = useState("createdAt");
  const [sortOrder, setSorOder] = useState("desc");
  const [view, setView] = useState(false);
  const [accountId, setAccountId] = useState("");

  const { data: bankAccountsData, refetch } =
    useFetchAllBankAccountsAndAssociatedCashbookQuery({
      page,
      limit,
      searchTerm,
      sortField,
      sortOrder,
    });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleViewCashbook = (id: string) => {
    setAccountId(id);
    setView(true);
  };

  return (
    <>
      {add && <CreateAccount setOpen={setAdd} refetch={refetch} />}

      <Modal
        width={"90%"}
        open={view}
        onCancel={() => setView(false)}
        footer={null}
      >
        <Cashbook accountId={accountId} />
      </Modal>

      <h1 className="text-xl font-semibold px-4 py-2 text-black">
        Bank Accounts
      </h1>

      <div className="bg-white mt-5 p-4">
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
          <div className="flex items-center gap-2">
            <button
              className={`${styles.primary_button} text-xs`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Create Bank Account</span>
            </button>
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th
                  className={styles.th}
                  style={{
                    position: "sticky",
                    left: 0,
                    zIndex: 10,
                    background: "#f4f4f5",
                  }}
                >
                  No
                </th>
                <th
                  className={`${styles.wide_tb_th} border`}
                  style={{
                    position: "sticky",
                    left: 50,
                    zIndex: 10,
                    background: "#f4f4f5",
                  }}
                >
                  GL Code
                </th>
                <th
                  className={`${styles.wide_tb_th} border`}
                  style={{
                    position: "sticky",
                    left: 170,
                    zIndex: 10,
                    background: "#f4f4f5",
                  }}
                >
                  Bank Account
                </th>
                <th
                  className={`${styles.wide_tb_th} border`}
                  style={{
                    position: "sticky",
                    left: 290,
                    zIndex: 10,
                    background: "#f4f4f5",
                  }}
                >
                  Account Name
                </th>
                <th
                  className={`${styles.wide_tb_th} border`}
                  style={{
                    position: "sticky",
                    left: 410,
                    zIndex: 10,
                    background: "#f4f4f5",
                  }}
                >
                  Account Number
                </th>
                <th className={`${styles.wide_tb_th} border`}>Cash Book</th>
                <th className={`${styles.wide_tb_th} border`}>Created At</th>
                <th className={`${styles.th} text-center hidden`}>Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {bankAccountsData?.data?.map((item, index) => (
                <tr
                  key={index}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 hover:cursor-pointer `}
                >
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 0,
                      zIndex: 12,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {(page - 1) * limit + index + 1}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.coa_id?.naturalCode}
                    style={{
                      position: "sticky",
                      left: 50,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.coa_id?.naturalCode}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.coa_id?.description}
                    style={{
                      position: "sticky",
                      left: 170,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.coa_id?.description}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.account_name}
                    style={{
                      position: "sticky",
                      left: 290,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.account_name}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.account_number}
                    style={{
                      position: "sticky",
                      left: 410,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.account_number}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    <span className="flex items-center gap-4">
                      <span
                        className="border border-blue-500 text-blue-600 hover:text-[white] flex  items-center py-1 px-3 rounded-full hover:bg-blue-600 transition-all duration-300 cursor-pointer"
                        title="View Document"
                        onClick={() => handleViewCashbook(item?._id)}
                      >
                        <FaBook size={14} /> View
                      </span>
                    </span>{" "}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {formatDate2(item?.createdAt)}
                  </td>

                  <td className={`${styles.td} border hidden`}>
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                        title="Edit"
                        // onClick={() => handleEditPopUp(item)}
                      >
                        <FaEdit size={14} className="" />
                      </span>
                      <span
                        className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                        title="Delete"
                        // onClick={() => handleDeleteButtonClick(item)}
                      >
                        <AiFillDelete size={14} />
                      </span>
                    </span>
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
            total={
              bankAccountsData?.pagination &&
              bankAccountsData?.pagination?.total
            }
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

const Cashbook = ({ accountId }: any) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setField] = useState("createdAt");
  const [sortOrder, setSorOder] = useState("desc");
  const { data: accountTransactions } = useFetchCasbookDataQuery({
    account_id: accountId,
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  return (
    <>
      <h1 className="font-extrabold text-center text-xl">CASH BOOK</h1>
      <div className="bg-white p-4">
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
        <div className="max-h-[70vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs bg-gray-900 text-white`}>
              <tr>
                <th className={styles.th}>No</th>
                <th className={`${styles.wide_tb_th} border`}>Date</th>
                <th className={`${styles.wide_tb_th} border`}>Details</th>
                <th className={`${styles.wide_tb_th} border text-right`}>
                  Debit
                </th>
                <th className={`${styles.wide_tb_th} border text-right`}>
                  Credit
                </th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {accountTransactions && accountTransactions?.data?.length > 0 ? (
                accountTransactions?.data?.map((transaction, index) => (
                  <tr
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100 hover:cursor-pointer `}
                  >
                    <td className={`${styles.td} border`}>
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={parseDate(transaction?.createdAt)}
                    >
                      {parseDate(transaction?.createdAt)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={transaction?.description}
                    >
                      {transaction?.description}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 text-right`}
                      title={transaction.db_amount}
                    >
                      {formatNumber(transaction?.db_amount)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25 text-right`}
                      title={transaction.cr_amount}
                    >
                      {formatNumber(transaction?.cr_amount)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    className="text-center py-4 text-red-500 font-bold"
                    colSpan={9}
                  >
                    No Transaction(s)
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
            total={
              accountTransactions?.pagination &&
              accountTransactions?.pagination?.total
            }
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default BanksAndCashbooks;
