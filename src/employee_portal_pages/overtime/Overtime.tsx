import { useState } from "react";
import CustomModal from "../../utils/CustomModal";
import RequestOvertime from "./RequestOvertime";
import { PageTitle } from "../../utils/PageTitle";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { FaEdit } from "react-icons/fa";
import { Pagination } from "antd";
import Loader from "../../components/Loader";
import EditModal from "../../utils/EditModal";
import { styles } from "../../styles";
import { formatDate } from "../../utils/helperFunction";
import { useOvertimeListQuery } from "../../redux/features/employee-portal-api/overtime";
import EditOvertime from "./EditOvertime";

const Overtime = () => {
  PageTitle("Overtime");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [department, setDepartment] = useState("");

  const {
    data: overtimeListData,
    isLoading: isOvertimeListLoading,
    refetch,
  } = useOvertimeListQuery({ page, limit });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleEditPopUp = (department: any) => {
    setDepartment(department);
    setEdit(true);
  };

  if (isOvertimeListLoading) {
    return <Loader />;
  }

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={RequestOvertime}
          refetch={refetch}
        />
      )}
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditOvertime}
          itemData={department}
          refetch={refetch}
        />
      )}

      <div className="pt-4 px-2 text-black">
        <h1 className="text-[18px] mb-3 font-medium">Overtime Requests</h1>
        <div className="bg-white p-4">
          <div className="flex justify-between mb-2">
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
              className={`${styles.primary_button}`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={18} />
              <span className="ml-2 max-md:hidden font-medium">New</span>
            </button>
          </div>
          <div className="table-wrapper max-h-[65vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th}`}>No</th>
                  <th className={`${styles.th}`}>Overtime Type</th>
                  <th className={`${styles.th}`}>Overtime Date</th>
                  <th className={`${styles.th}`}>Requested Date</th>
                  <th className={`${styles.th}`}>Status</th>
                  <th className={`${styles.th}`}>Decision Note</th>
                  <th className={`${styles.th} !text-center`}>Action</th>
                </tr>
              </thead>
              <tbody className="text-sm max-sm:text-xs">
                {overtimeListData?.data &&
                overtimeListData?.data?.overtime_data?.length > 0 ? (
                  overtimeListData?.data?.overtime_data?.map(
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
                          {overtime?.status === "approved" ? (
                            <span className="text-green-700 font-bold">
                              Approved
                            </span>
                          ) : overtime?.status === "rejected" ? (
                            <span className="text-red-700 font-bold">
                              Rejected
                            </span>
                          ) : (
                            <span className="text-yellow-700 font-bold">
                              Pending
                            </span>
                          )}
                        </td>
                        <td className={`${styles.td}`}>
                          {overtime?.decision_note || ""}
                        </td>

                        <td className={`${styles.td}`}>
                          <span className="flex items-center justify-center gap-4">
                            {overtime?.status === "pending" ? (
                              <button
                                className={`border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer`}
                                title="Edit"
                                onClick={() => handleEditPopUp(overtime)}
                              >
                                <FaEdit size={14} className="" />
                              </button>
                            ) : (
                              <button
                                className={`border pointer-events-none bg-yellow-50 border-yellow-50 text-yellow-400 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer`}
                                disabled
                              >
                                <FaEdit size={14} className="" />
                              </button>
                            )}
                          </span>
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td className="border-y text-center py-1" colSpan={12}>
                      <span className="text-red-500">No data</span>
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
                (overtimeListData?.data && overtimeListData?.data.totalCount) ||
                1
              }
              onChange={handleChangePage}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Overtime;
