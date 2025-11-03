import { useEffect, useState } from "react";
import CustomModal from "../../../utils/CustomModal";
import AddRank from "./AddRank";
import EditRank from "./EditRank";
import { PageTitle } from "../../../utils/PageTitle";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { FaEdit } from "react-icons/fa";
import { AiFillDelete } from "react-icons/ai";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import { RxReset } from "react-icons/rx";
import EditModal from "../../../utils/EditModal";
import { styles } from "../../../styles";
import {
  useRankListQuery,
  useRankDeleteMutation,
  useResetAllowableLeaveDaysMutation,
  useUpdateCedisMutation,
} from "../../../redux/features/sections/ranksApi";
import Swal from "sweetalert2";
import { formatNumber } from "../../../utils/helperFunction";

function formatNames(names: string[]): string {
  return names.join(", ");
}

const Ranks = () => {
  PageTitle("Ranks | Payroll");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [rank, setRank] = useState("");

  const [
    deleteRank,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useRankDeleteMutation();

  const [
    resetLeaveDays,
    { data: resetData, isSuccess: isResetting, error: resetError },
  ] = useResetAllowableLeaveDaysMutation();

  const [
    recalculateCedisForGrade,
    {
      data: recalculatedData,
      isSuccess: isRecalculatingSuccess,
      error: recalculatingError,
    },
  ] = useUpdateCedisMutation();

  const {
    data: rankListData,
    isLoading: isRankListLoading,
    refetch,
  } = useRankListQuery({ page, limit, searchTerm, sortField, sortOrder });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleDeleteButtonClick = async (rank: any) => {
    const result = await Swal.fire({
      title: "Delete Rank",
      text: "Do you want to delete this rank ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteRank(rank._id);
      refetch();
    }
  };

  const handleResetLeaveDays = async (rank: any) => {
    const result = await Swal.fire({
      title: "Reset Allowable Leave Days",
      text: "Do you want to reset allowable leave days to default ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#0000bb",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Reset",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await resetLeaveDays(rank._id);
      refetch();
    }
  };

  const handleRecalculateCedis = async () => {
    const result = await Swal.fire({
      title: "Recalculate GHS Salary",
      text: "This will update GHS salaries using the current USD→GHS exchange rate. Continue?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#0000bb",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Update",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await recalculateCedisForGrade(undefined); // ✅ no argument
        refetch(); // refresh the ranks table
        Swal.fire("Updated!", "All GHS values have been updated.", "success");
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Failed to update GHS values.", "error");
      }
    }
  };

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

  useEffect(() => {
    if (isResetting) {
      const message = `${resetData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
    }
    if (deletionError) {
      if ("data" in resetError) {
        const errorData = resetError as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isResetting, resetError]);

  useEffect(() => {
    if (isRecalculatingSuccess) {
      const message =
        recalculatedData?.message || "Cedi values updated successfully";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
    }

    if (recalculatingError) {
      const errorData = recalculatingError as any;
      Swal.fire({
        title: "Oops...",
        text: errorData?.data?.error || "Failed to update GHS values.",
        icon: "error",
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
    }
  }, [isRecalculatingSuccess, recalculatingError, recalculatedData]);

  const handleEditPopUp = (rank: any) => {
    setRank(rank);
    setEdit(true);
  };

  const handleSort = (field: any) => {
    if (field === sortField) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // if (isRankListLoading) {
  //   return <Loader />;
  // }
  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddRank}
          refetch={refetch}
          big={true}
        />
      )}
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditRank}
          itemData={rank}
          refetch={refetch}
          big={true}
        />
      )}
      <div className="pt-4 px-2">
        <h1 className="text-[18px] mb-3 font-bold">Ranks</h1>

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
            <div className="flex relative w-[25%] max-md:w-[55%]">
              <input
                type="text"
                name="search"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
                placeholder="Search..."
                className={`w-full text-[14px] px-[1rem] py-[0.5rem] border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#39afd1] focus:border-transparent transition duration-200`}
              />
              <AiOutlineSearch
                size={18}
                className="absolute right-3 top-[50%] transform -translate-y-1/2 text-gray-500"
              />
            </div>
            <div className="flex gap-5">
              <button
                className={`${styles.primary_button} bg-yellow-600 focus:ring-yellow-800 hover:bg-yellow-800`}
                onClick={handleRecalculateCedis}
                title="Recalculate salary values using current exchange rate"
              >
                <RxReset size={18} />
                <span className="max-md:hidden">Recalculate Salary Values</span>
              </button>
              <button
                className={`${styles.primary_button}`}
                onClick={() => setAdd(true)}
              >
                <LiaPlusSquareSolid size={18} />
                <span className="ml-2 max-md:hidden font-medium">New Rank</span>
              </button>

              {/* <button
                className={`${styles.primary_button} bg-red-500 focus:ring-red-800 hover:bg-red-800`}
                onClick={handleResetLeaveDays}
                title="Reset Allowable Leave days"
              >
                <RxReset size={18} />
                <span className="max-md:hidden">
                  Reset Allowable Leave days
                </span>
              </button> */}
            </div>
          </div>
          <div className="table-wrapper max-h-[65vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th} border`}>No</th>
                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("name")}
                    >
                      Name
                      {sortField === "name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span} justify-end`}
                      onClick={() => handleSort("basic_salary")}
                    >
                      Basic Salary
                      {sortField === "basic_salary" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span} justify-end`}
                      onClick={() => handleSort("hourly_rate")}
                    >
                      Hourly Rate
                      {sortField === "hourly_rate" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.th} border`}>Allowances</th>
                  <th className={`${styles.th} border`}>Deduction</th>
                  {/* <th className={`${styles.th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("allowable_leave_days")}
                    >
                      Allowable Leave Days
                      {sortField === "allowable_leave_days" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th> */}
                  <th className={`${styles.th} !text-center border`}>Action</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {rankListData && rankListData.data?.length > 0 ? (
                  rankListData.data.map((rank: any, index: any) => (
                    <tr
                      key={index}
                      className={`${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100`}
                    >
                      <td className={`${styles.td} border`}>
                        {(page - 1) * limit + index + 1}
                      </td>
                      <td className={`${styles.td} border`}>{rank?.name}</td>
                      <td
                        className={`${styles.td} text-right border text-[11px]`}
                      >
                        <p className="flex flex-col">
                          <span className="font-mono font-bold">
                            <span className="font-mono">GHS</span>{" "}
                            {formatNumber(rank?.basic_salary) || "0.00"}{" "}
                          </span>
                          <span className="font-mono text-red-600 font-bold">
                            <span className="font-mono">USD</span>{" "}
                            {formatNumber(rank?.basic_salary_usd) || "0.00"}{" "}
                          </span>
                        </p>
                      </td>
                      <td
                        className={`${styles.td} text-right border  text-[11px]`}
                      >
                        <p className="flex flex-col">
                          <span className="font-mono font-bold">
                            <span className="font-mono">GHS</span>{" "}
                            {formatNumber(rank?.hourly_rate) || "0.00"}{" "}
                          </span>
                          <span className="font-mono text-red-600 font-bold">
                            <span className="font-mono">USD</span>{" "}
                            {formatNumber(rank?.hourly_rate_usd) || "0.00"}{" "}
                          </span>
                        </p>
                      </td>
                      <td className={`${styles.td} border`}>
                        {formatNames(rank?.allowance_names)}
                      </td>
                      <td className={`${styles.td} border`}>
                        {formatNames(rank?.deduction_names)}
                      </td>
                      {/* 
                      <td className={`${styles.td}`}>
                        {rank?.allowable_leave_days}
                      </td> */}
                      <td className={`${styles.td} border`}>
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                            title="Edit"
                            onClick={() => handleEditPopUp(rank)}
                          >
                            <FaEdit size={14} className="" />
                          </span>
                          <span
                            className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                            title="Delete"
                            onClick={() => handleDeleteButtonClick(rank)}
                          >
                            <AiFillDelete size={14} />
                          </span>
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
              total={rankListData && rankListData.totalCount}
              onChange={handleChangePage}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Ranks;
