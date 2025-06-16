import { useEffect, useState } from "react";
import CustomModal from "../../utils/CustomModal";
import EditUser from "./EditUser";
import AddUser from "./AddUser";
import { PageTitle } from "../../utils/PageTitle";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { FaEdit, FaUserCheck, FaUserLock } from "react-icons/fa";
import { AiFillDelete } from "react-icons/ai";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import EditModal from "../../utils/EditModal";
import {
  useUserListQuery,
  useUserDeleteMutation,
  useDisableUserMutation,
} from "../../redux/features/users/userApi";
import Swal from "sweetalert2";
import { styles } from "../../styles";

const Users = () => {
  PageTitle("Users | Payroll");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [user, setUser] = useState("");

  const [disableUser, { data, isSuccess, error }] = useDisableUserMutation();

  const [
    deleteUser,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useUserDeleteMutation();

  const {
    data: userListData,
    isLoading: isUserListLoading,
    refetch,
  } = useUserListQuery({ page, limit, searchTerm, sortField, sortOrder });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleDeleteButtonClick = async (user: any) => {
    const result = await Swal.fire({
      title: "Delete User",
      text: "Do you want to delete this user ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteUser(user._id);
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

  const handleDisableButtonClick = async (user: any) => {
    const result = await Swal.fire({
      title: "Disable User",
      text: "Do you want to disable this User ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#0000bb",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Disable",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await disableUser({ _id: user._id });
      refetch();
    }
  };

  const handleEnableButtonClick = async (user: any) => {
    const result = await Swal.fire({
      title: "Enable User",
      text: "Do you want to enable this User ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#0000bb",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Enable",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await disableUser({ _id: user._id });
      refetch();
    }
  };

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error, data]);

  const handleEditPopUp = (user: any) => {
    setUser(user);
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

  // if (isUserListLoading) {
  //   return <Loader />;
  // }
  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddUser}
          refetch={refetch}
          big={true}
        />
      )}
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditUser}
          itemData={user}
          refetch={refetch}
          big={true}
        />
      )}
      <div className="pt-4 px-2">
        <h1 className="text-[18px] mb-3 font-medium">User & Privileges</h1>

        <div className="bg-white p-4">
          <div className="flex justify-between mb-2">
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
              <span className="ml-2 max-md:hidden font-medium">New</span>
            </button>
          </div>
          <div className="table-wrapper max-h-[65vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th}`}>No</th>
                  <th className={`${styles.wide_tb_th2}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("firstname")}
                    >
                      First Name
                      {sortField === "firstname" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th2}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("lastname")}
                    >
                      Last Name
                      {sortField === "lastname" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th2}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("other_names")}
                    >
                      Other Name
                      {sortField === "other_names" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th2}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("email")}
                    >
                      Email
                      {sortField === "email" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th2}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("phone")}
                    >
                      Phone
                      {sortField === "phone" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th2}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("type")}
                    >
                      Role
                      {sortField === "type" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  {/* <th className={`${styles.wide_tb_th2}`}>
                    <span className={`${styles.sort_span}`}>Status</span>
                  </th> */}
                  <th className={`${styles.wide_tb_th}`}>Ref Staff</th>
                  <th className="text-center p-[15px]">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {userListData && userListData.data !== null ? (
                  userListData.data.map((user: any, i: any) => (
                    <tr
                      key={i}
                      className={`${
                        i % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100`}
                    >
                      <td className={`${styles.td}`}>
                        {(page - 1) * limit + i + 1}
                      </td>
                      <td className={`${styles.td}`}>{user?.firstname}</td>
                      <td className={`${styles.td}`}>{user?.lastname}</td>
                      <td className={`${styles.td}`}>{user?.other_names}</td>
                      <td className={`${styles.td}`}>{user?.email}</td>
                      <td className={`${styles.td}`}>{user?.phone}</td>
                      <td className={`${styles.td}`}>{user?.type}</td>
                      {/* <td className={`${styles.td}`}>
                        {user?.enabled ? "Enabled" : "Disabled"}
                      </td> */}

                      <td className={`${styles.td}`}>
                        <div className="flex cursor-pointer items-center rounded-lg transition-colors hover:bg-slate-50">
                          {/* Info */}
                          <div
                            className="flex-1"
                            hidden={!user?.ref_staff?.staff_id}
                          >
                            <p className="font-semibold text-slate-800 text-xs">
                              {user?.ref_staff?.firstname}{" "}
                              {user?.ref_staff?.lastname}
                              {user?.ref_staff?.is_head && (
                                <span className="ml-2 inline-block rounded bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-600">
                                  HOD
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500">
                              ID: {user?.ref_staff?.staff_id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="text-center p-[10px]">
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-blue-500 text-blue-500 hover:text-white flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-blue-500 transition-all duration-300 cursor-pointer"
                            title="Edit"
                            onClick={() => handleEditPopUp(user)}
                          >
                            <FaEdit size={14} className="" />
                          </span>

                          {user?.enabled ? (
                            // ENABLED - Option to disable
                            <div className="flex items-center gap-2">
                              <span
                                className="border border-red-500 text-red-500 hover:text-white flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-red-500 transition-all duration-300 cursor-pointer"
                                title="Disable User"
                                onClick={() => handleDisableButtonClick(user)}
                              >
                                <FaUserLock size={14} />
                              </span>
                              <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                                Active
                              </span>
                            </div>
                          ) : (
                            // DISABLED - Option to enable
                            <div className="flex items-center gap-2">
                              <span
                                className="border border-green-500 text-green-500 hover:text-white flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-green-500 transition-all duration-300 cursor-pointer"
                                title="Enable User"
                                onClick={() => handleEnableButtonClick(user)}
                              >
                                <FaUserCheck size={14} />
                              </span>
                              <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700">
                                Disabled
                              </span>
                            </div>
                          )}

                          <button
                            className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer disabled:cursor-not-allowed disabled:bg-red-100 disabled:text-red-300"
                            title="Delete"
                            onClick={() => handleDeleteButtonClick(user)}
                            // disabled
                          >
                            <AiFillDelete size={14} />
                          </button>
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="border-y text-center py-2" colSpan={12}>
                      <span className="text-red-500 font-extrabold">
                        No results found
                      </span>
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
              total={userListData && userListData.totalCount}
              onChange={handleChangePage}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Users;
