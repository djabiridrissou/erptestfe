import { useState } from "react";
import { styles } from "../../../styles";
import { Pagination } from "antd";
import EditOvertime from "./EditOvertime";
import EditModal from "../../../utils/EditModal";
import { Link } from "react-router-dom";
import { PageTitle } from "../../../utils/PageTitle";
import Loader from "../../../components/Loader";
import {
  capitalizeFirstLetter,
  formatDate2,
} from "../../../utils/helperFunction";

import {
  usePendingOvertimeQuery,
  useApprovedOvertimeQuery,
  useRejectedOvertimeQuery,
  useBatchOvertimesAdminQuery,
} from "../../../redux/features/reports/payrollRun";
import { LiaPlusSquareSolid } from "react-icons/lia";
import AdminRequestOvertime from "./AdminRequestOvertime";
import CustomModal from "../../../utils/CustomModal";
import { FaEdit } from "react-icons/fa";

const getCurrentMonth = () => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
  return `${year}-${month}`;
};

const Approved_overtime = () => {
  PageTitle("Approved Overtime | Payroll");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [overtime, setOvertime] = useState("");

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  let monthYear = selectedMonth.split("-");
  let year = monthYear[0];
  let monthNo = monthYear[1];
  let month = "March";

  if (monthNo == "01") {
    month = "January";
  }
  if (monthNo == "02") {
    month = "February";
  }
  if (monthNo == "03") {
    month = "March";
  }
  if (monthNo == "04") {
    month = "April";
  }
  if (monthNo == "05") {
    month = "May";
  }
  if (monthNo == "06") {
    month = "June";
  }
  if (monthNo == "07") {
    month = "July";
  }
  if (monthNo == "08") {
    month = "August";
  }
  if (monthNo == "09") {
    month = "September";
  }
  if (monthNo == "10") {
    month = "October";
  }
  if (monthNo == "11") {
    month = "November";
  }
  if (monthNo == "12") {
    month = "December";
  }

  const handleDateChange = (e: any) => {
    setSelectedMonth(e.target.value);
  };

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleEditPopUp = (overtime: any) => {
    setOvertime(overtime);
    setEdit(true);
  };

  const { data: pendingList } = usePendingOvertimeQuery({
    page,
    limit,
    month,
    year,
  });
  const { data: rejectedList } = useRejectedOvertimeQuery({
    limit,
    page,
    month,
    year,
  });

  const {
    data: approvedList,
    isLoading: approvedLoading,
    refetch,
  } = useApprovedOvertimeQuery({ limit, page, month, year });

  const { data: batchList, isLoading: batchLoading } =
    useBatchOvertimesAdminQuery({ page, limit });

  if (approvedLoading) {
    return <Loader />;
  }

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AdminRequestOvertime}
          refetch={refetch}
        />
      )}

      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditOvertime}
          itemData={overtime}
          refetch={refetch}
        />
      )}

      <section className="flex gap-6 mt-6 px-4 overflow-x-auto text-black">
        <div className="w-[260px] min-h-[120px] p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
          <Link to={"/batch-overtime"} className="flex flex-col items-center">
            <span className="text-lg font-bold text-blue-500">Batch</span>
            <span className="text-gray-500 text-sm">-</span>
            <span className="text-xl font-semibold">
              {batchList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>
        <div className="w-[260px] min-h-[120px] p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
          <Link to={"/pending-overtime"} className="flex flex-col items-center">
            <span className="text-lg font-bold text-yellow-500">Pending</span>
            <span className="text-gray-500 text-sm">-</span>
            <span className="text-xl font-semibold">
              {pendingList?.data?.totalCount || 0}
            </span>
          </Link>
        </div>

        <div className="w-[260px] min-h-[120px] p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
          <Link
            to={"/approved-overtime"}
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
            to={"/rejected-overtime"}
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
          Approved Overtime Applications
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

          <div className="flex items-center gap-2">
            <span className="max-md:hidden text-gray-700 font-medium">
              Period:
            </span>
            <input
              type="month"
              id="month"
              className={`${styles.period_date_input}`}
              value={selectedMonth}
              onChange={handleDateChange}
            />
          </div>

          <button
            className={`${styles.primary_button}`}
            onClick={() => setAdd(true)}
            title="Add overtime for employees"
          >
            <LiaPlusSquareSolid size={18} />
            <span className="ml-2 max-md:hidden font-medium">New</span>
          </button>
        </div>
        <div className="table-wrapper max-h-[50vh] overflow-y-auto bg-white border-gray-200">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={`${styles.th} border`}>No</th>
                <th className={`${styles.wide_tb_th2} border`}>Staff ID</th>
                <th className={`${styles.wide_tb_th2} border`}>Employee Name</th>
                <th className={`${styles.wide_tb_th2} border`}>Overtime Type</th>
                <th className={`${styles.wide_tb_th2} border`}>Overtime Date</th>
                <th className={`${styles.wide_tb_th2} border`}>Requested Date</th>
                <th className={`${styles.wide_tb_th2} border`}>Status</th>
                <th className={`${styles.wide_tb_th2} border`}>Decision Note</th>
                <th className={`${styles.wide_tb_th2} border`}>Action By</th>
                <th className={`${styles.wide_tb_th2} border`}>Role</th>
                <th className={`${styles.wide_tb_th2} border`}>Action</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {approvedList.data?.overtime_data &&
              approvedList?.data?.overtime_data.length > 0 ? (
                approvedList?.data?.overtime_data?.map(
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
                      <td className={`${styles.td} truncate-25`}>
                        {overtime?.overtime_name}
                      </td>
                      <td className={`${styles.td}`}>
                        {overtime?.overtime_date &&
                          formatDate2(overtime?.overtime_date)}
                      </td>
                      <td className={`${styles.td}`}>
                        {overtime?.created_at &&
                          formatDate2(overtime?.created_at)}
                      </td>
                      <td className={`${styles.td}`}>
                        <span className={`font-semibold text-green-600`}>
                          {capitalizeFirstLetter(overtime?.status) ||
                            "Approved"}
                        </span>
                      </td>
                      <td className={`${styles.td}`}>
                        {overtime?.decision_note}
                      </td>
                      <td className={`${styles.td}`}>
                        {overtime.approving_admin_firstname ||
                        overtime.approving_admin_lastname ? (
                          <span>{`${overtime?.approving_admin_firstname} ${overtime?.approving_admin_lastname}`}</span>
                        ) : (
                          <span>{`${overtime?.approving_employee_firstname} ${overtime?.approving_employee_lastname}`}</span>
                        )}
                      </td>

                      <td className={`${styles.td}`}>
                        {overtime?.approving_admin_firstname ||
                        overtime?.approving_admin_lastname ? (
                          <span>Admin</span>
                        ) : (
                          <span>Entity Head</span>
                        )}
                      </td>

                      <td className={`${styles.td} !text-center`}>
                        <span className="flex items-center justify-center">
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
            total={(approvedList?.data && approvedList.data.totalCount) || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default Approved_overtime;
