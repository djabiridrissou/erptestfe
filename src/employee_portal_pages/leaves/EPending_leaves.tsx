import { useState } from "react";
import { styles } from "../../styles";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import { FaEdit } from "react-icons/fa";
import EditLeave from "./EEditLeave";
import EditModal from "../../utils/EditModal";
import {
  usePendingLeavesQuery,
  useApprovedLeavesQuery,
  useRejectedLeavesQuery,
} from "../../redux/features/employee-portal-api/leaveApi";
import Loader from "../../components/Loader";
import { capitalizeFirstLetter, formatDate } from "../../utils/helperFunction";
import { Link } from "react-router-dom";
import { PageTitle } from "../../utils/PageTitle";

const Pending_leaves = () => {
  PageTitle("Pending Leaves");
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [leave, setLeave] = useState("");

  const {
    data: pendingList,
    isLoading: pendingLoading,
    refetch,
  } = usePendingLeavesQuery({ page, limit });

  const { data: approvedList } = useApprovedLeavesQuery({ limit, page });
  const { data: rejectedList } = useRejectedLeavesQuery({ limit, page });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleEditPopUp = (leave: any) => {
    setLeave(leave);
    setEdit(true);
  };

  if (pendingLoading) {
    return <Loader />;
  }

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

      <section className="flex gap-5 mt-5 px-2 overflow-x-auto text-[black]">
        <div className="w-[250px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
          <Link
            to={"/employee-portal/pending-leaves"}
            className="flex flex-col items-center"
          >
            <span className="text-[16px] font-extrabold text-yellow-600">
              Pending
            </span>
            <span>-</span>
            <span className="text-[14.4px]">
              {pendingList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>
        <div className="w-[250px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
          <Link
            to={"/employee-portal/approved-leaves"}
            className="flex flex-col items-center"
          >
            <span className="text-[16px] font-extrabold text-green-600">
              Approved
            </span>
            <span>-</span>
            <span className="text-[14.4px]">
              {approvedList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>
        <div className="w-[250px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
          <Link
            to={"/employee-portal/rejected-leaves"}
            className="flex flex-col items-center"
          >
            <span className="text-[16px] font-extrabold text-red-600">
              Rejected
            </span>
            <span>-</span>
            <span className="text-[14.4px]">
              {rejectedList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>
      </section>

      <section className="pt-5 px-2">
        <h3 className="text-[20px] font-[600]">Pending Leave Applications</h3>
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
        <div className="table-wrapper max-h-[40vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className="table-auto w-full bg-white">
            <thead className="sticky -top-1 text-[14.4px] z-[9] bg-slate-100">
              <tr>
                <th className={`min-w-[50px]`}>No</th>
                <th className={`${styles.wide_tb_th} border-y`}>Staff ID</th>
                <th className={`${styles.wide_tb_th} border-y`}>
                  Employee Name
                </th>
                <th className={`${styles.wide_tb_th} border-y`}>Leave Name</th>
                <th className={`${styles.wide_tb_th} border-y`}>Leave Type</th>
                <th className={`${styles.wide_tb_th} border-y`}>
                  Requested Date
                </th>
                <th className={`${styles.wide_tb_th} border-y`}>Period</th>
                <th className={`${styles.wide_tb_th} border-y`}>Days</th>
                <th className={`${styles.wide_tb_th} border-y`}>Status</th>
                <th className={`${styles.wide_tb_th} border-y`}>Reason</th>
                <th className={`${styles.wide_tb_th} border-y`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {pendingList?.data?.pending_leaves &&
              pendingList?.data?.pending_leaves.length > 0 ? (
                pendingList?.data?.pending_leaves?.map((leave: any, i: any) => (
                  <tr
                    key={i}
                    className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}
                  >
                    <td className="text-center p-[10px]">
                      {(page - 1) * limit + i + 1}
                    </td>
                    <td className="text-center py-3">{leave?.staff_id}</td>
                    <td className="text-center py-3">
                      {leave?.firstname + " " + leave?.lastname}
                    </td>
                    <td className="text-center py-3">{leave?.leave_name}</td>
                    <td className="text-center py-3">
                      {capitalizeFirstLetter(leave?.type)}
                    </td>
                    <td className="text-center py-3">
                      {formatDate(leave?.created_at)}
                    </td>
                    <td className="text-center py-3">
                      {formatDate(leave?.start_date) +
                        "-" +
                        formatDate(leave?.end_date)}
                    </td>
                    <td className="text-center py-3">{leave?.duration}</td>
                    <td className="text-center py-3">
                      <span className="text-yellow-600">{leave?.status}</span>
                    </td>
                    <td className="text-center py-3">{leave?.reason}</td>
                    <td className="text-center p-[10px]">
                      <span className="flex items-center justify-center gap-4">
                        <button
                          className={`border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer`}
                          title="Edit"
                          onClick={() => handleEditPopUp(leave)}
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
                    <span className="text-red-500 font-extrabold">No data</span>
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
            total={1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default Pending_leaves;
