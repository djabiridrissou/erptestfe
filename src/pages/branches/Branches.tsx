import { useEffect, useState } from "react";
import CustomModal from "../../utils/CustomModal";
import AddBranch from "./AddBranch";
import EditBranch from "./EditBranch";
import { PageTitle } from "../../utils/PageTitle";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { FaEdit } from "react-icons/fa";
import { AiFillDelete } from "react-icons/ai";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import Loader from "../../components/Loader";
import {
  useBranchListQuery,
  useBranchDeleteMutation,
} from "../../redux/features/bank/branchApi";
import EditModal from "../../utils/EditModal";
import Swal from "sweetalert2";
import { styles } from "../../styles";

const Branches = () => {
  PageTitle("Branches | HR");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("branch");
  const [sortOrder, setSortOrder] = useState("asc");
  const [branch, setBranch] = useState("");

  const [
    deleteBranch,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useBranchDeleteMutation();

  const {
    data: branchListData,
    isLoading: isBranchListLoading,
    refetch,
  } = useBranchListQuery({ page, limit, searchTerm, sortField, sortOrder });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleDeleteButtonClick = async (branch: any) => {
    const result = await Swal.fire({
      title: "Delete Branch",
      text: "Do you want to delete this branch ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteBranch(branch._id);
      refetch();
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

  const handleEditPopUp = (bank: any) => {
    setBranch(bank);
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

  // if (isBranchListLoading) {
  //   return <Loader />;
  // }

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddBranch}
          refetch={refetch}
        />
      )}
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditBranch}
          itemData={branch}
          refetch={refetch}
        />
      )}
      <div className="pt-4 px-2">
        <h1 className="text-[18px] mb-3 font-medium">Branches</h1>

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
            <button
              className={`${styles.primary_button}`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={18} />
              <span className="ml-2 max-md:hidden font-medium">New Branch</span>
            </button>
          </div>
          <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th} border`}>No</th>
                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("bank_id")}
                    >
                      Bank
                      {sortField === "bank_id" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("name")}
                    >
                      Branch
                      {sortField === "name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.th} text-center border`}>Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {branchListData && branchListData.data?.length > 0 ? (
                  branchListData.data.map((branch: any, index: any) => (
                    <tr
                      key={index}
                      className={`${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100`}
                    >
                      <td className={`${styles.td} border`}>
                        {(page - 1) * limit + index + 1}
                      </td>
                      <td className={`${styles.td} border`}>
                        {branch?.bank[0]?.name}
                      </td>
                      <td className={`${styles.td} border`}>{branch?.name}</td>
                      <td className={`${styles.td} border`}>
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                            title="Edit"
                            onClick={() => handleEditPopUp(branch)}
                          >
                            <FaEdit size={14} className="" />
                          </span>
                          <span
                            className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                            title="Delete"
                            onClick={() => handleDeleteButtonClick(branch)}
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
              total={branchListData && branchListData.totalCount}
              onChange={handleChangePage}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Branches;
