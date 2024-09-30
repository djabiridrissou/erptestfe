import { useState } from "react";
import { styles } from "../../styles";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import { FaEdit } from "react-icons/fa";
import EEditOvertime from "./EEditOvertime";
import EditModal from "../../utils/EditModal";
import { Link } from "react-router-dom";
import { PageTitle } from "../../utils/PageTitle";

import { capitalizeFirstLetter, formatDate } from "../../utils/helperFunction";

import {
  usePendingOvertimeQuery,
  useApprovedOvertimeQuery,
  useRejectedOvertimeQuery,
  useBatchOvertimesQuery,
} from "../../redux/features/employee-portal-api/overtime";

const Rejected_overtime = () => {
  PageTitle("Rejected Overtime | HR");
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [overtime, setOvertime] = useState("");

  const { data: pendingList } = usePendingOvertimeQuery({ page, limit });
  const { data: approvedList } = useApprovedOvertimeQuery({ limit, page });
  const { data: batchList } = useBatchOvertimesQuery({ page, limit });

  const { data: rejectedList } = useRejectedOvertimeQuery({ limit, page });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleEditPopUp = (overtime: any) => {
    setOvertime(overtime);
    setEdit(true);
  };

  return (
    <>
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EEditOvertime}
          itemData={overtime}
          // refetch={refetch}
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
          Rejected Overtime Applications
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
        </div>
        <div className="table-wrapper max-h-[40vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead}`}>
              <tr>
                <th className={`${styles.th}`}>No</th>
                <th className={`${styles.th}`}>Staff ID</th>
                <th className={`${styles.th}`}>Employee Name</th>
                <th className={`${styles.th}`}>Overtime Type</th>
                <th className={`${styles.th}`}>Overtime Date</th>
                <th className={`${styles.th}`}>Requested Date</th>
                <th className={`${styles.th}`}>Status</th>
                <th className={`${styles.th}`}>Decision Note</th>
              </tr>
            </thead>
            <tbody>
              {rejectedList?.data?.overtime_data &&
              rejectedList?.data?.overtime_data.length > 0 ? (
                rejectedList?.data?.overtime_data?.map(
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
                        <span className="text-red-600 font-semibold">
                          {capitalizeFirstLetter(overtime?.status) ||
                            "Rejected"}
                        </span>
                      </td>
                      <td className={`${styles.td}`}>
                        {overtime?.decision_note}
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
            total={(rejectedList?.data && rejectedList.data.totalCount) || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default Rejected_overtime;
