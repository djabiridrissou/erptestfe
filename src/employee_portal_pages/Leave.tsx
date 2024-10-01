import { useState } from "react";
import { styles } from "../styles";
import { LiaPlusSquareSolid } from "react-icons/lia";
import Apply_leave from "./Apply_leave";
import CustomModal from "../utils/CustomModal";
import { Pagination } from "antd";
import { PageTitle } from "../utils/PageTitle";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { useLeaveListQuery } from "../redux/features/employee-portal-api/leaveApi";
import Loader from "../components/Loader";
import { formatDate } from "../utils/helperFunction";
import { FaEdit } from "react-icons/fa";
import EditModal from "../utils/EditModal";
import Edit_applied_leave from "./Edit_applied_leave";

const Leave = () => {
  PageTitle("Leaves");
  const [edit, setEdit] = useState(false);
  const [add, setAdd] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [leave, setLeave] = useState("");

  const { employee } = useSelector((state: RootState) => state.employee_auth);

  const { data, isLoading, refetch } = useLeaveListQuery({ page, limit });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleEditPopUp = (leave: any) => {
    setLeave(leave);
    setEdit(true);
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={Apply_leave}
          refetch={refetch}
        />
      )}

      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={Edit_applied_leave}
          itemData={leave}
          refetch={refetch}
        />
      )}

      <section className="pt-6 px-3">
        <h3 className="text-xl font-semibold text-gray-800">
          All My Leave Applications{" "}
        </h3>
      </section>

      <section className="flex gap-5 mt-5 px-2 overflow-x-auto">
        <div className="w-[250px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
          <div className="flex flex-col items-center">
            <span className="text-[16px] font-extrabold text-blue-600">
              Rem. Leave Days
            </span>
            <span>-</span>
            <span className="text-[14.4px]">
              {employee?.remaining_leave_days}
            </span>
          </div>
        </div>
        <div className="w-[250px] min-h-[116px] p-[24px] bg-white rounded-md shadow">
          <div className="flex flex-col items-center">
            <span className="text-[16px] font-extrabold">All</span>
            <span>-</span>
            <span className="text-[14.4px]">{data?.data?.totalCount || 0}</span>
          </div>
        </div>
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
          <div className="flex items-center gap-2">
            <button
              className="flex items-center justify-center gap-1 bg-[#39afd1] text-white py-[7.2px] px-[14.4px] max-md:px-[10px] shadow-md rounded-sm focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] transition-all duration-300"
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Apply</span>
            </button>
          </div>
        </div>
        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead}`}>
              <tr>
                <th className={`${styles.th}`}>No</th>
                <th className={`${styles.th}`}>Leave Name</th>
                <th className={`${styles.th}`}>Leave Type</th>
                <th className={`${styles.th}`}>Requested Date</th>
                <th className={`${styles.th}`}>Period</th>
                <th className={`${styles.th}`}>Days</th>
                <th className={`${styles.th}`}>Status</th>
                <th className={`${styles.th}`}>Reason</th>
                <th className={`${styles.th}`}>Decision Note</th>
                <th className={`${styles.th} text-center`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {data?.data && data?.data?.leaves?.length > 0 ? (
                data?.data?.leaves?.map((leave: any, i: any) => (
                  <tr
                    key={i}
                    className={`${
                      i % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100`}
                  >
                    <td className={`${styles.td}`}>
                      {(page - 1) * limit + i + 1}
                    </td>
                    <td className={`${styles.td}`}>{leave?.leave_name}</td>
                    <td className={`${styles.td}`}>{leave?.type}</td>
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
                      {leave?.status === "approved" ? (
                        <span className="text-green-700 font-bold">
                          Approved
                        </span>
                      ) : leave?.status === "rejected" ? (
                        <span className="text-red-700 font-bold">Rejected</span>
                      ) : (
                        <span className="text-yellow-700 font-bold">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className={`${styles.td}`}>{leave?.reason}</td>
                    <td className={`${styles.td}`}>{leave?.decision_note}</td>

                    <td className={`${styles.td}`}>
                      <span className="flex items-center justify-center gap-4">
                        {leave?.status === "pending" ? (
                          <button
                            className={`border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer`}
                            title="Edit"
                            onClick={() => handleEditPopUp(leave)}
                          >
                            <FaEdit size={14} className="" />
                          </button>
                        ) : (
                          <button
                            className={`border pointer-events-none bg-yellow-50 border-yellow-50 text-yellow-400 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer`}
                            // title="Edit"
                            // onClick={() => handleEditPopUp(leave)}
                            disabled
                          >
                            <FaEdit size={14} className="" />
                          </button>
                        )}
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
            total={(data && data?.data?.totalCount) || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default Leave;
