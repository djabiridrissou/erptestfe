import { useEffect, useState } from "react";
import CustomModal from "../../../utils/CustomModal";
import AddDepartment from "./AddEntity";
import EditEntity from "./EditEntity";
import { PageTitle } from "../../../utils/PageTitle";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { FaEdit } from "react-icons/fa";
import { AiFillDelete } from "react-icons/ai";
import { HiUserGroup } from "react-icons/hi2";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import {
  useEntityListQuery,
  useEntityDeleteMutation,
} from "../../../redux/features/sections/entityApi";
import EditModal from "../../../utils/EditModal";
import AppointDepartmentHead from "./AppointHead";
import { styles } from "../../../styles";
import Swal from "sweetalert2";
import { capitalizeFirstLetter } from "../../../utils/helperFunction";

const Entities = () => {
  PageTitle("Entities | HR");
  const [add, setAdd] = useState(false);
  const [selectHead, setSelectHead] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [department, setDepartment] = useState("");

  const [
    deleteDepartment,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useEntityDeleteMutation();

  const { data: departmentListData, refetch } = useEntityListQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    designation: "department",
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleDeleteButtonClick = async (department: any) => {
    const result = await Swal.fire({
      title: "Delete Entity",
      text: "Do you want to delete this entity ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteDepartment(department._id);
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
          text: errorData.data.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isDeletingSuccess, deletionError, deletedData]);

  const handleEditPopUp = (department: any) => {
    setDepartment(department);
    setEdit(true);
  };

  const handleHeadPopUp = (department: any) => {
    setDepartment(department);
    setSelectHead(true);
  };

  const handleSort = (field: any) => {
    if (field === sortField) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddDepartment}
          refetch={refetch}
        />
      )}
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditEntity}
          itemData={department}
          refetch={refetch}
        />
      )}

      {selectHead && (
        <EditModal
          open={selectHead}
          setOpen={setSelectHead}
          Component={AppointDepartmentHead}
          itemData={department}
          refetch={refetch}
        />
      )}

      <div className="py-4 px-2 flex justify-between">
        <h1 className="text-2xl mb-3 font-medium text-black">
          Organizational Entities
        </h1>
        <button
          className={`${styles.primary_button}`}
          onClick={() => setAdd(true)}
        >
          <LiaPlusSquareSolid size={18} />
          <span className="ml-2 max-md:hidden font-medium">
            Create New Entity
          </span>
        </button>
      </div>

      <div className="pt-4 px-2 bg-white mx-2">
        <h1 className="text-lg mb-3 font-medium text-black">Departments</h1>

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
            {/* <button
              className={`${styles.primary_button}`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={18} />
              <span className="ml-2 max-md:hidden font-medium">New</span>
            </button> */}
          </div>
          <div className="table-wrapper max-h-[40vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th} border`}>No</th>
                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("name")}
                    >
                      <span>Name</span>
                      {sortField === "name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("designation")}
                    >
                      <span>Designation</span>
                      {sortField === "designation" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("current_head_name")}
                    >
                      <span>Head</span>
                      {sortField === "current_head_name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th} border`}>
                    <span className={`${styles.sort_span}`}>
                      Cost Center Code Range
                    </span>
                  </th>

                  <th className={`${styles.th} text-center border`}>Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {departmentListData?.data &&
                departmentListData?.data?.data?.length > 0 ? (
                  departmentListData?.data?.data?.map(
                    (department: any, index: any) => (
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
                          {department.name}
                        </td>
                        <td className={`${styles.td} border`}>
                          {capitalizeFirstLetter(department?.designation) || ""}
                        </td>

                        <td className={`${styles.td} border`}>
                          {department?.current_head_name || ""}
                        </td>
                        <td className={`${styles.td} border`}>
                          {department?.from + " - " + department?.to}
                        </td>
                        <td className={`${styles.td} border`}>
                          <span className="flex items-center justify-center gap-4">
                            <span
                              className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                              title="Edit"
                              onClick={() => handleEditPopUp(department)}
                            >
                              <FaEdit size={14} className="" />
                            </span>
                            <span
                              className="border border-purple-500 text-purple-500 hover:text-[white] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-purple-500 transition-all duration-300 cursor-pointer"
                              title="Select Head"
                              onClick={() => handleHeadPopUp(department)}
                            >
                              <HiUserGroup size={14} className="" />
                            </span>
                            <span
                              className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                              title="Delete"
                              onClick={() =>
                                handleDeleteButtonClick(department)
                              }
                            >
                              <AiFillDelete size={14} />
                            </span>
                          </span>
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td className="border-y text-center py-2" colSpan={12}>
                      <span className="text-red-500 font-bold">No data</span>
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
                departmentListData?.data && departmentListData.data?.totalCount
              }
              onChange={handleChangePage}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>

      <br />
      <Units />
    </>
  );
};

const Units = () => {
  const [selectHead, setSelectHead] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("naturalCode");
  const [sortOrder, setSortOrder] = useState("asc");
  const [entity, setEntity] = useState("");

  const [
    deleteEntity,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useEntityDeleteMutation();

  const { data: entityListData, refetch } = useEntityListQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    designation: "unit",
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleDeleteButtonClick = async (department: any) => {
    const result = await Swal.fire({
      title: "Delete Entity",
      text: "Do you want to delete this entity ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteEntity(department._id);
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
          text: errorData.data.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isDeletingSuccess, deletionError, deletedData]);

  const handleEditPopUp = (department: any) => {
    setEntity(department);
    setEdit(true);
  };

  const handleHeadPopUp = (department: any) => {
    setEntity(department);
    setSelectHead(true);
  };

  const handleSort = (field: any) => {
    if (field === sortField) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  return (
    <>
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditEntity}
          itemData={entity}
          refetch={refetch}
        />
      )}

      {selectHead && (
        <EditModal
          open={selectHead}
          setOpen={setSelectHead}
          Component={AppointDepartmentHead}
          itemData={entity}
          refetch={refetch}
        />
      )}
      <div className="pt-4 px-2 bg-white mx-2">
        <h1 className="text-lg mb-3 font-medium text-black">Units</h1>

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
          </div>
          <div className="table-wrapper max-h-[40vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th} border`}>No</th>
                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("name")}
                    >
                      <span>Name</span>
                      {sortField === "name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("designation")}
                    >
                      <span>Designation</span>
                      {sortField === "designation" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("reporting_entity_name")}
                    >
                      <span>Reporting Department</span>
                      {sortField === "reporting_entity_name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("current_head_name")}
                    >
                      <span>Head</span>
                      {sortField === "current_head_name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("naturalCode")}
                    >
                      <span> Cost Center Code Range</span>
                      {sortField === "naturalCode" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th} text-center border`}>Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {entityListData?.data &&
                entityListData?.data?.data?.length > 0 ? (
                  entityListData?.data?.data?.map(
                    (department: any, index: any) => (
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
                          {department.name}
                        </td>
                        <td className={`${styles.td} border`}>
                          {capitalizeFirstLetter(department?.designation) || ""}
                        </td>

                        <td className={`${styles.td} border`}>
                          {department?.reporting_entity_name || ""}
                        </td>
                        <td className={`${styles.td} border`}>
                          {department?.current_head_name || ""}
                        </td>
                        <td className={`${styles.td} border`}>
                          {department?.naturalCode}
                        </td>
                        <td className={`${styles.td} border`}>
                          <span className="flex items-center justify-center gap-4">
                            <span
                              className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                              title="Edit"
                              onClick={() => handleEditPopUp(department)}
                            >
                              <FaEdit size={14} className="" />
                            </span>
                            <span
                              className="border border-purple-500 text-purple-500 hover:text-[white] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-purple-500 transition-all duration-300 cursor-pointer"
                              title="Select Head"
                              onClick={() => handleHeadPopUp(department)}
                            >
                              <HiUserGroup size={14} className="" />
                            </span>
                            <span
                              className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                              title="Delete"
                              onClick={() =>
                                handleDeleteButtonClick(department)
                              }
                            >
                              <AiFillDelete size={14} />
                            </span>
                          </span>
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td className="border-y text-center py-2" colSpan={12}>
                      <span className="text-red-500 font-bold">No data</span>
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
              total={entityListData?.data && entityListData.data?.totalCount}
              onChange={handleChangePage}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Entities;
