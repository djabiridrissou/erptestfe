import { useState } from "react";
import { styles } from "../../styles";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import { FaEdit } from "react-icons/fa";
import EditLeave from "./EditLeave";
import EditModal from "../../utils/EditModal";
import { Link } from "react-router-dom";
import { PageTitle } from "../../utils/PageTitle";
import {
  useApprovedLeavesQuery,
  usePendingLeavesQuery,
  useRejectedLeavesQuery,
} from "../../redux/features/users/leaveApi";
import { formatDate } from "../../utils/helperFunction";

const Rejected_leaves = () => {
  PageTitle("Rejected Leaves | HR");
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [leave, setLeave] = useState("");

  const { data: pendingList } = usePendingLeavesQuery({ page, limit });
  const { data: rejectedList } = useRejectedLeavesQuery({ limit, page });

  const { data: approvedList } = useApprovedLeavesQuery({ limit, page });

  let refetch;

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleEditPopUp = (leave: any) => {
    setLeave(leave);
    setEdit(true);
  };

  return (
    <>
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditLeave}
          itemData={leave}
          refetch={refetch}
        />
      )}

      <section className="flex gap-5 mt-5 px-2 overflow-x-auto">
        <div className="flex-shrink-0 w-[250px] min-h-[116px] p-6 bg-white rounded-lg shadow-md transition-transform transform hover:scale-105 hover:shadow-lg">
          <Link to={"/pending-leaves"} className="flex flex-col items-center">
            <span className="text-lg font-extrabold text-yellow-600">
              Pending
            </span>
            <span className="text-sm text-gray-500">-</span>
            <span className="text-xl font-semibold">
              {pendingList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>
        <div className="flex-shrink-0 w-[250px] min-h-[116px] p-6 bg-white rounded-lg shadow-md transition-transform transform hover:scale-105 hover:shadow-lg">
          <Link to={"/approved-leaves"} className="flex flex-col items-center">
            <span className="text-lg font-extrabold text-green-600">
              Approved
            </span>
            <span className="text-sm text-gray-500">-</span>
            <span className="text-xl font-semibold">
              {approvedList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>
        <div className="flex-shrink-0 w-[250px] min-h-[116px] p-6 bg-white rounded-lg shadow-md transition-transform transform hover:scale-105 hover:shadow-lg">
          <Link to={"/rejected-leaves"} className="flex flex-col items-center">
            <span className="text-lg font-extrabold text-red-600">
              Rejected
            </span>
            <span className="text-sm text-gray-500">-</span>
            <span className="text-xl font-semibold">
              {rejectedList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>
      </section>

      <section className="pt-6 px-3">
        <h3 className="text-xl font-semibold text-gray-800">
          Rejected Leave Applications
        </h3>
      </section>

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
          <div className="hidden relative w-[25%] max-md:w-[55%]">
            <input
              type="text"
              name="search"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
              placeholder="Search..."
              className={`w-full text-[14px] px-[0.75rem] border border-gray-400 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.2px] focus:ring-gray-300 focus:border-gray-400`}
            />
            <AiOutlineSearch
              size={18}
              className="absolute right-2 top-[7px]  text-gray-400"
            />
          </div>
        </div>
        <div className="table-wrapper max-h-[50vh] overflow-y-auto bg-white rounded-md shadow-lg border border-gray-200">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead}`}>
              <tr>
                <th className={`${styles.th}`}>No</th>
                <th className={`${styles.wide_tb_th} border-y`}>Staff ID</th>
                <th className={`${styles.th}`}>Employee Name</th>
                <th className={`${styles.th}`}>Leave Name</th>
                <th className={`${styles.th}`}>Leave Type</th>
                <th className={`${styles.th}`}>Requested Date</th>
                <th className={`${styles.th}`}>Period</th>
                <th className={`${styles.th}`}>Days</th>
                <th className={`${styles.th}`}>Status</th>
                <th className={`${styles.th}`}>Reason</th>
                <th className={`${styles.th}`}>Decision Note</th>
              </tr>
            </thead>
            <tbody>
              {rejectedList?.data?.rejected_leaves &&
              rejectedList?.data?.rejected_leaves.length > 0 ? (
                rejectedList?.data?.rejected_leaves?.map(
                  (leave: any, i: any) => (
                    <tr
                      key={i}
                      className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}
                    >
                      <td className="text-center p-[10px]">
                        {(page - 1) * limit + i + 1}
                      </td>
                      <td className={`${styles.td}`}>{leave?.staff_id}</td>
                      <td className={`${styles.td}`}>
                        {leave?.firstname + " " + leave?.lastname}
                      </td>
                      <td className={`${styles.td}`}>{leave?.leave_name}</td>
                      <td className={`${styles.td}`}>
                        {leave?.type === "paid" ? "With pay" : "Without pay"}
                      </td>
                      <td className={`${styles.td}`}>
                        {formatDate(leave?.created_at)}
                      </td>
                      <td className={`${styles.td}`}>
                        {formatDate(leave?.start_date) +
                          "-" +
                          formatDate(leave?.end_date)}
                      </td>
                      <td className={`${styles.td}`}>{leave?.duration}</td>
                      <td className={`${styles.td}`}>
                        <span className="text-red-600 font-bold">
                          {leave?.status === "rejected" ? "Rejected" : ""}
                        </span>
                      </td>
                      <td className={`${styles.td}`}>{leave?.reason}</td>
                      <td className={`${styles.td}`}>{leave?.decision_note}</td>
                    </tr>
                  )
                )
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
            total={(rejectedList?.data && rejectedList?.data?.totalCount) || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default Rejected_leaves;
