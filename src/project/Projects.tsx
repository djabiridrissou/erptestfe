import { useEffect, useState } from "react";
import { PageTitle } from "../utils/PageTitle";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { styles } from "../styles";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { FaEdit } from "react-icons/fa";
import {
  capitalizeFirstLetter,
  formatDate2,
  formatNumber,
} from "../utils/helperFunction";
import { Pagination } from "antd";
import {
  useProjectsListQuery,
  useDeleteProjectMutation,
} from "../redux/features/finance/projects";
import { useNavigate } from "react-router-dom";
import AddProject from "./AddProject";
import EditProject from "./EditProject";

import CustomModal from "../utils/CustomModal";
import EditModal from "../utils/EditModal";
import Swal from "sweetalert2";

interface IProjectsData {
  _id: string;
  description: string;
  type: string;
  customer_name: string;
  expected_start: string;
  expected_closure: string;
  contract_total: 5000;
  currency: string;
  percentage_completion: number;
  remaining_days: number;
  created_by: string;
  updated_by: string;
  status: string;
  documents: [];
  project_code: string;
  budgetted_amount: string;
  tender_price: string;
  createdAt: string;
  updatedAt: string;
}

const Projects = () => {
  PageTitle("Projects");
  const navigate = useNavigate();
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [project, setProject] = useState("");

  const { data, refetch } = useProjectsListQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
  });

  const [
    deleteProject,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useDeleteProjectMutation();

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleEditPopUp = (project: any) => {
    setProject(project);
    setEdit(true);
  };

  const handleDeleteButtonClick = async (project: any) => {
    const result = await Swal.fire({
      title: "Delete Project",
      text: `Are you sure you want to delete the ${project.description} project? This will permanently delete all data associated with this project.`,
      icon: "warning", // Appropriate warning icon
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteProject({ project_id: project._id });
      refetch();
    }
  };

  const handleSort = (field: any) => {
    if (field === sortField) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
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

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddProject}
          refetch={refetch}
        />
      )}
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditProject}
          itemData={project}
          refetch={refetch}
        />
      )}
      <div className="pt-4 px-2">
        <h1 className="text-lg mb-3 font-bold">Projects</h1>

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
                className={`w-full px-[1rem] border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#39afd1] focus:border-transparent transition duration-200`}
              />
              <AiOutlineSearch
                size={18}
                className="absolute right-3 top-[50%] transform -translate-y-1/2 text-gray-500"
              />
            </div>
            <button
              className={`${styles.primary_button} text-xs`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={18} />
              <span className="ml-2 max-md:hidden font-medium">
                New Project
              </span>
            </button>
          </div>

          <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead} text-xs`}>
                <tr className="">
                  <th className={`${styles.th} border`}>No</th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("project_code")}
                    >
                      <span>Project ID</span>
                      {sortField === "project_code" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("description")}
                    >
                      <span>Description</span>
                      {sortField === "description" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("customer_name")}
                    >
                      <span>Customer Name</span>
                      {sortField === "customer_name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("expected_start")}
                    >
                      <span>Expected Start</span>
                      {sortField === "expected_start" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("expected_closure")}
                    >
                      <span>Expected Closure</span>
                      {sortField === "expected_closure" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border hidden`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("tender_price_total")}
                    >
                      <span>Tender Price Total ($)</span>
                      {sortField === "tender_price_total" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border hidden`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("budgetted_amount")}
                    >
                      <span>Budgeted Amount ($)</span>
                      {sortField === "budgetted_amount" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border hidden`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("contract_total")}
                    >
                      <span>Contract Amount ($)</span>
                      {sortField === "contract_total" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("status")}
                    >
                      <span>Status</span>
                      {sortField === "status" &&
                        (sortOrder === "status" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("createdAt")}
                    >
                      <span>Created At</span>
                      {sortField === "createdAt" &&
                        (sortOrder === "createdAt" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("updatedAt")}
                    >
                      <span>Updated At</span>
                      {sortField === "updatedAt" &&
                        (sortOrder === "updatedAt" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th} border text-center`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data && data?.data?.length > 0 ? (
                  data?.data?.map((item: IProjectsData, index: any) => (
                    <tr
                      key={index}
                      className={`${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100 cursor-pointer`}
                      hidden={item.project_code === "JPROJ-001"}
                      // onClick={() => navigate(`/project/details/${item._id}`)}
                    >
                      <td
                        className={`${styles.td} border`}
                        onClick={() => navigate(`/project/details/${item._id}`)}
                      >
                        {(page - 1) * limit + index + 1}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() => navigate(`/project/details/${item._id}`)}
                      >
                        {item.project_code}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() => navigate(`/project/details/${item._id}`)}
                      >
                        <span className={``} title={item.description}>
                          {item?.description?.length > 20
                            ? item.description?.slice(0, 20) + "..."
                            : item.description}
                        </span>
                      </td>

                      <td
                        className={`${styles.td} border`}
                        onClick={() => navigate(`/project/details/${item._id}`)}
                      >
                        {capitalizeFirstLetter(item.customer_name)}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() => navigate(`/project/details/${item._id}`)}
                      >
                        {formatDate2(item.expected_start)}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() => navigate(`/project/details/${item._id}`)}
                      >
                        {formatDate2(item.expected_closure)}
                      </td>

                      <td
                        className={`${styles.td} border font-bold hidden`}
                        onClick={() => navigate(`/project/details/${item._id}`)}
                      >
                        {formatNumber(item.tender_price) || "0.00"}
                      </td>
                      <td
                        className={`${styles.td} border font-bold hidden`}
                        onClick={() => navigate(`/project/details/${item._id}`)}
                      >
                        {formatNumber(item.budgetted_amount) || "0.00"}
                      </td>
                      <td
                        className={`${styles.td} border font-bold hidden`}
                        onClick={() => navigate(`/project/details/${item._id}`)}
                      >
                        {formatNumber(item.contract_total) || "0.00"}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() => navigate(`/project/details/${item._id}`)}
                      >
                        {capitalizeFirstLetter(item.status)}
                      </td>
                      <td className={`${styles.td} border`}>
                        {formatDate2(item.createdAt)}
                      </td>
                      <td className={`${styles.td} border`}>
                        {formatDate2(item.updatedAt)}
                      </td>
                      <td className={`${styles.td} border`}>
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                            title="Edit"
                            onClick={() => handleEditPopUp(item)}
                          >
                            <FaEdit size={14} className="" />
                          </span>
                          <span
                            className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                            title="Delete"
                            onClick={() => handleDeleteButtonClick(item)}
                          >
                            <AiFillDelete size={14} />
                          </span>
                        </span>
                      </td>
                    </tr>
                  ))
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
              total={(data && data?.pagination?.total) || 1}
              onChange={handleChangePage}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Projects;
