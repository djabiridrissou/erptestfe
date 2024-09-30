import { useState } from "react";
import { styles } from "../../styles";
import { Pagination } from "antd";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { FaEdit } from "react-icons/fa";
import EEditOvertime from "./EEditOvertime";
import EditModal from "../../utils/EditModal";
import Loader from "../../components/Loader";
import { capitalizeFirstLetter, formatDate } from "../../utils/helperFunction";
import { Link } from "react-router-dom";
import { PageTitle } from "../../utils/PageTitle";
import HeadRequestOvertime from "./HeadRequestOvertime";
import {
  usePendingOvertimeQuery,
  useApprovedOvertimeQuery,
  useRejectedOvertimeQuery,
  useBatchOvertimesQuery,
} from "../../redux/features/employee-portal-api/overtime";
import CustomModal from "../../utils/CustomModal";

const Pending_overtime = () => {
  PageTitle("Pending Overtime");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [overtime, setOvertime] = useState("");

  const {
    data: pendingList,
    isLoading: pendingLoading,
    refetch,
  } = usePendingOvertimeQuery({ page, limit });

  const { data: approvedList } = useApprovedOvertimeQuery({ limit, page });
  const { data: rejectedList } = useRejectedOvertimeQuery({ limit, page });
  const { data: batchList } = useBatchOvertimesQuery({ limit, page });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleEditPopUp = (overtime: any) => {
    setOvertime(overtime);
    setEdit(true);
  };

  if (pendingLoading) {
    return <Loader />;
  }

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={HeadRequestOvertime}
          refetch={refetch}
        />
      )}
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EEditOvertime}
          itemData={overtime}
          refetch={refetch}
        />
      )}

      <section className="flex gap-6 mt-6 px-4 overflow-x-auto text-black">
        <div className="w-[260px] min-h-[120px] p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
          <Link
            to={"/employee-portal/batch-overtime"}
            className="flex flex-col items-center"
          >
            <span className="text-lg font-bold text-blue-500">Batch</span>
            <span className="text-gray-500 text-sm">-</span>
            <span className="text-xl font-semibold">
              {batchList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>
        <div className="w-[260px] min-h-[120px] p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
          <Link
            to={"/employee-portal/pending-overtime"}
            className="flex flex-col items-center"
          >
            <span className="text-lg font-bold text-yellow-500">Pending</span>
            <span className="text-gray-500 text-sm">-</span>
            <span className="text-xl font-semibold">
              {pendingList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>

        <div className="w-[260px] min-h-[120px] p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
          <Link
            to={"/employee-portal/approved-overtime"}
            className="flex flex-col items-center"
          >
            <span className="text-lg font-bold text-green-600">Approved</span>
            <span className="text-gray-500 text-sm">-</span>
            <span className="text-xl font-semibold">
              {approvedList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>

        <div className="w-[260px] min-h-[120px] p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
          <Link
            to={"/employee-portal/rejected-overtime"}
            className="flex flex-col items-center"
          >
            <span className="text-lg font-bold text-red-600">Rejected</span>
            <span className="text-gray-500 text-sm">-</span>
            <span className="text-xl font-semibold">
              {rejectedList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>
      </section>

      <section className="pt-6 px-3">
        <h3 className="text-xl font-semibold text-gray-800">
          Pending Overtime Applications
        </h3>
      </section>

      <div className="bg-white mt-5 p-4">
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-2 items-center">
            <span className="max-md:hidden text-gray-700 font-medium">
              Show
            </span>
            <select
              name="limit"
              id="limit"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className={`${styles.limit_select}`}
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="max-md:hidden text-gray-700 font-medium">
              entries
            </span>
          </div>

          <button
            className={`${styles.primary_button} hidden`}
            onClick={() => setAdd(true)}
          >
            <LiaPlusSquareSolid size={18} />
            <span className="ml-2 max-md:hidden font-medium">New</span>
          </button>
        </div>
        <div className="table-wrapper max-h-[40vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead}`}>
              <tr>
                <th className="px-4 py-2">No</th>
                <th className="px-4 py-2">Staff ID</th>
                <th className="px-4 py-2">Employee Name</th>
                <th className="px-4 py-2">Overtime Type</th>
                <th className="px-4 py-2">Overtime Date</th>
                <th className="px-4 py-2">Requested Date</th>
                <th className="px-4 py-2">Status</th>
                <th className={`${styles.th}`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {pendingList?.data?.overtime_data &&
              pendingList?.data?.overtime_data.length > 0 ? (
                pendingList?.data?.overtime_data?.map(
                  (overtime: any, i: any) => (
                    <tr
                      key={i}
                      className={`${
                        i % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100`}
                    >
                      <td className={`${styles.td}`}>
                        {(page - 1) * limit + i + 1}
                      </td>
                      <td className={`${styles.td}`}>{overtime?.staff_id}</td>
                      <td className={`${styles.td} !text-left`}>
                        {overtime?.firstname + " " + overtime?.lastname}
                      </td>
                      <td className={`${styles.td}`}>
                        {overtime?.overtime_name}
                      </td>
                      <td className={`${styles.td}`}>
                        {overtime?.overtime_date &&
                          formatDate(overtime?.overtime_date)}
                      </td>

                      <td className={`${styles.td}`}>
                        {overtime?.created_at &&
                          formatDate(overtime?.created_at)}
                      </td>
                      <td className={`${styles.td}`}>
                        <span className="text-yellow-600 font-semibold">
                          {capitalizeFirstLetter(overtime?.status) || "Pending"}
                        </span>
                      </td>
                      <td className={`${styles.td} !text-center`}>
                        <span className="flex items-center justify-center gap-4">
                          <button
                            className="border border-yellow-500 text-yellow-500 hover:text-white py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300"
                            title="Edit"
                            onClick={() => handleEditPopUp(overtime)}
                          >
                            <FaEdit size={14} />
                          </button>
                        </span>
                      </td>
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
            total={(pendingList?.data && pendingList?.data.totalCount) || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default Pending_overtime;
