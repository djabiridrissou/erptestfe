import { useEffect, useState } from "react";
import CustomModal from "../../../utils/CustomModal";
import AddPME from "./AddPME";
import EditPME from "./EditPME";
import { PageTitle } from "../../../utils/PageTitle";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { FaEdit } from "react-icons/fa";
import { AiFillDelete } from "react-icons/ai";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import Loader from "../../../components/Loader";
import EditModal from "../../../utils/EditModal";
import {
  usePmeListQuery,
  usePmeDeleteMutation,
  useUpdatePMECedisMutation,
} from "../../../redux/features/configurations/pmeApi";
import { styles } from "../../../styles";
import Swal from "sweetalert2";
import {
  capitalizeFirstLetter,
  formatNumber,
} from "../../../utils/helperFunction";
import { RxReset } from "react-icons/rx";

const PME = () => {
  PageTitle("Payroll Monetary Element | Payroll");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createAt");
  const [sortOrder, setSortOrder] = useState("asc");
  const [pme, setPme] = useState("");

  const [
    deletePme,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = usePmeDeleteMutation();

  const {
    data: pmeListData,
    isLoading: isPmeListLoading,
    refetch,
  } = usePmeListQuery({ page, limit, searchTerm, sortField, sortOrder });

  const [
    recalculateCedisForGrade,
    {
      data: recalculatedData,
      isSuccess: isRecalculatingSuccess,
      error: recalculatingError,
    },
  ] = useUpdatePMECedisMutation();

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleDeleteButtonClick = async (pme: any) => {
    const result = await Swal.fire({
      title: "Delete PME",
      text: "Do you want to delete this PME ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deletePme(pme._id);
      refetch();
    }
  };

  const handleRecalculateCedis = async () => {
    const result = await Swal.fire({
      title: "Recalculate GHS PMEs",
      text: "This will update GHS PMEs using the current USD→GHS exchange rate. Continue?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#0000bb",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Update",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await recalculateCedisForGrade(undefined);
        refetch();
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
  }, [isDeletingSuccess, deletionError, deletedData]);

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

  const handleEditPopUp = (pme: any) => {
    setPme(pme);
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

  // if (isPmeListLoading) {
  //   return <Loader />;
  // }

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddPME}
          refetch={refetch}
          big={true}
        />
      )}
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditPME}
          itemData={pme}
          refetch={refetch}
          big={true}
        />
      )}
      <div className="pt-4 px-2">
        <h1 className="text-[18px] mb-3 font-bold">
          Payroll Monetary Elements
        </h1>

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
                <span className="max-md:hidden">Recalculate PME Values</span>
              </button>
              <button
                className={`${styles.primary_button}`}
                onClick={() => setAdd(true)}
              >
                <LiaPlusSquareSolid size={18} />
                <span className="ml-2 max-md:hidden font-medium">
                  New Payroll Monetary
                </span>
              </button>
            </div>
          </div>
          <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th}`}>No</th>
                  <th className={`${styles.th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("name")}
                    >
                      Name
                      {sortField === "name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("level")}
                    >
                      Level
                      {sortField === "level" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("type")}
                    >
                      Type
                      {sortField === "type" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th}`}>
                    <span
                      className={`${styles.sort_span} justify-end`}
                      onClick={() => handleSort("amount")}
                    >
                      Amount
                      {sortField === "amount" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th} text-center`}>Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {pmeListData && pmeListData.data?.length > 0 ? (
                  pmeListData.data.map((pme: any, index: any) => (
                    <tr
                      key={index}
                      className={`${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100`}
                    >
                      <td className={`${styles.td}`}>
                        {(page - 1) * limit + index + 1}
                      </td>
                      <td className={`${styles.td}`}>{pme?.name}</td>
                      <td className={`${styles.td}`}>
                        {capitalizeFirstLetter(pme?.level) || ""}
                      </td>
                      <td className={`${styles.td}`}>{pme?.type}</td>
                      <td className={`${styles.td} text-right text-[11px]`}>
                        {pme?.bonus_amount ? (
                          <p className="flex flex-col">
                            <span className="font-mono font-bold">
                              <span className="font-mono">GHS</span>{" "}
                              {formatNumber(pme?.bonus_amount) || "0.00"}
                            </span>
                            <span className="font-mono text-red-600 font-bold">
                              <span className="font-mono">USD</span>{" "}
                              {formatNumber(pme?.bonus_amount_usd) || "0.00"}{" "}
                            </span>
                          </p>
                        ) : pme?.daily_allowance_amount ? (
                          <p className="flex flex-col">
                            <span className="font-mono font-bold">
                              <span className="font-mono">GHS</span>{" "}
                              {formatNumber(pme?.daily_allowance_amount) ||
                                "0.00"}
                            </span>
                            <span className="font-mono text-red-600 font-bold">
                              <span className="font-mono">USD</span>{" "}
                              {formatNumber(pme?.daily_allowance_amount_usd) ||
                                "0.00"}{" "}
                            </span>
                          </p>
                        ) : pme?.deduction_amount ? (
                          <p className="flex flex-col">
                            <span className="font-mono font-bold">
                              <span className="font-mono">GHS</span>{" "}
                              {formatNumber(pme?.deduction_amount) || "0.00"}
                            </span>
                            <span className="font-mono text-red-600 font-bold">
                              <span className="font-mono">USD</span>{" "}
                              {formatNumber(pme?.deduction_amount_usd) ||
                                "0.00"}{" "}
                            </span>
                          </p>
                        ) : pme?.allowance_amount ? (
                          <p className="flex flex-col">
                            <span className="font-mono font-bold">
                              <span className="font-mono">GHS</span>{" "}
                              {formatNumber(pme?.allowance_amount) || "0.00"}
                            </span>
                            <span className="font-mono text-red-600 font-bold">
                              <span className="font-mono">USD</span>{" "}
                              {formatNumber(pme?.allowance_amount_usd) ||
                                "0.00"}{" "}
                            </span>
                          </p>
                        ) : pme?.allowance_percentage &&
                          pme?.allowance_percentage_to == "salary" ? (
                          <span>
                            {pme?.allowance_percentage}% of{" "}
                            <span className="border border-[#39afd1] text-[#39afd1] text-[10px] py-[2.62px] px-[4.2px] rounded-md font-bold">
                              Basic Salary
                            </span>
                          </span>
                        ) : pme?.allowance_percentage &&
                          pme?.allowance_percentage_to == "gross" ? (
                          <span>
                            {pme?.allowance_percentage}% of{" "}
                            <span className="border border-[#313a46] text-[#313a46] text-[10px] py-[2.62px] px-[4.2px] rounded-md font-bold">
                              Gross Salary
                            </span>
                          </span>
                        ) : pme?.deduction_percentage &&
                          pme?.deduction_percentage_to == "salary" ? (
                          <span>
                            {pme?.deduction_percentage}% of{" "}
                            <span className="border border-[#313a46] text-[#313a46] text-[10px] py-[2.62px] px-[4.2px] rounded-md font-bold">
                              Basic Salary
                            </span>
                          </span>
                        ) : pme?.deduction_percentage &&
                          pme?.deduction_percentage_to == "gross" ? (
                          <span>
                            {pme?.deduction_percentage}% of{" "}
                            <span className="border border-[#313a46] text-[#313a46] text-[10px] py-[2.62px] px-[4.2px] rounded-md font-bold">
                              Gross Salary
                            </span>
                          </span>
                        ) : pme?.allowance_percentage &&
                          pme?.allowance_perc_allowances_names &&
                          pme.allowance_perc_allowances_names.length > 0 ? (
                          <span>
                            {pme.allowance_percentage}% of{" "}
                            {pme?.allowance_perc_allowances_names?.map(
                              (item: any, index: any) => (
                                <span
                                  key={index}
                                  className="border border-[#313a46] text-[#313a46] text-[10px] py-[2.62px] px-[4.2px] rounded-md font-bold mr-1"
                                >
                                  {item}
                                </span>
                              )
                            )}
                          </span>
                        ) : pme?.deduction_percentage &&
                          pme?.deduction_perc_allowances_names &&
                          pme.deduction_perc_allowances_names.length > 0 ? (
                          <span>
                            {pme.deduction_percentage}% of{" "}
                            {pme?.deduction_perc_allowances_names?.map(
                              (item: any, index: any) => (
                                <span
                                  key={index}
                                  className="border border-[#313a46] text-[#313a46] text-[10px] py-[2.62px] px-[4.2px] rounded-md font-bold mr-1"
                                >
                                  {item}
                                </span>
                              )
                            )}
                          </span>
                        ) : null}
                      </td>

                      <td className={`${styles.td}`}>
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                            title="Edit"
                            onClick={() => handleEditPopUp(pme)}
                          >
                            <FaEdit size={14} className="" />
                          </span>
                          <span
                            className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                            title="Delete"
                            onClick={() => handleDeleteButtonClick(pme)}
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
              total={(pmeListData && pmeListData.totalCount) || 1}
              onChange={handleChangePage}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default PME;
