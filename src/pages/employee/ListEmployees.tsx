import { useEffect, useState } from "react";
import CustomModal from "../../utils/CustomModal";
import LoadEmployees from "./LoadEmployees";
import { PageTitle } from "../../utils/PageTitle";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { FaEdit } from "react-icons/fa";
import { AiFillDelete } from "react-icons/ai";
import { PiExportBold } from "react-icons/pi";
import { FaFile } from "react-icons/fa";
import { Modal, Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import {
  useEmployeeListQuery,
  useEmployeeDeleteMutation,
} from "../../redux/features/employee/employeeApi";
import { useNavigate } from "react-router-dom";
import { styles } from "../../styles";
import {
  capitalizeFirstLetter,
  exportData,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { MdCastForEducation } from "react-icons/md";
import Qualifications from "./Qualifications";
import { useStatusFullListQuery } from "../../redux/features/configurations/statusApi";

const ListEmployees = () => {
  PageTitle("Employees List | HR");
  const navigate = useNavigate();
  const [qualification, SetQualification] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [add, setAdd] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [status, setStatus] = useState("");
  const [consultant, setConsultant] = useState("");
  const [subcontractor, setSubcontractor] = useState("");

  const { data: statusList } = useStatusFullListQuery({});

  const [
    deleteEmployee,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useEmployeeDeleteMutation();

  const {
    data: employeeListData,
    isLoading: isEmployeeListLoading,
    refetch,
  } = useEmployeeListQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    status,
    consultant: consultant, // Convert string to boolean
    subcontractor: subcontractor,
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleDeleteButtonClick = async (employee: any) => {
    const result = await Swal.fire({
      title: "Delete Employee",
      text: "Do you want to delete this employee ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteEmployee(employee._id);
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
  }, [isDeletingSuccess, deletionError]);

  //view qualifications
  const handleViewQualification = (employee: any) => {
    SetQualification(employee);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    SetQualification([]);
  };

  const handleSort = (field: any) => {
    if (field === sortField) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // Handle filter changes
  const handleFilterChange = () => {
    refetch(); // Refetch data with new filters
  };

  // if (isEmployeeListLoading) {
  //   return <Loader />;
  // }

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={LoadEmployees}
          refetch={refetch}
        />
      )}
      <Modal open={isModalOpen} onCancel={handleCloseModal} footer={null}>
        <div className="mt-6">
          <Qualifications
            employee={qualification}
            // data={executivesData}
            // level={level}
            // id={id}
          />
        </div>
      </Modal>
      <div className="pt-4 px-2">
        <h1 className="text-[18px] mb-3 font-medium">Employees List</h1>

        {/* Filter Section */}
        <div className="filter-section hidden">
          <h4 className="filter-header">Filter Employees</h4>

          <div className="filters">
            {/* Status Dropdown */}
            <div className="filter-group">
              <label className="filter-label">
                Status:
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All</option>
                  {statusList?.data &&
                    statusList.data.map((status, i) => (
                      <option key={i} value={status.id}>
                        {status.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>

            {/* Consultant Dropdown */}
            <div className="filter-group">
              <label className="filter-label">
                Consultant:
                <select
                  value={consultant}
                  onChange={(e) => setConsultant(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All</option>
                  <option value="true">Yes</option>
                </select>
              </label>
            </div>

            {/* Subcontractor Dropdown */}
            <div className="filter-group">
              <label className="filter-label">
                Subcontractor:
                <select
                  value={subcontractor}
                  onChange={(e) => setSubcontractor(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All</option>
                  <option value="true">Yes</option>
                </select>
              </label>
            </div>

            {/* Apply Filters Button */}
            <div className="filter-group">
              <button className="apply-filters" onClick={handleFilterChange}>
                Apply Filters
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white p-4">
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

            {/* Status Dropdown */}
            <div className="">
              <label className="">
                Status:
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={`${styles.limit_select}`}
                >
                  <option value="">All</option>
                  {statusList?.data &&
                    statusList.data.map((status, i) => (
                      <option key={i} value={status.id}>
                        {status.name}
                      </option>
                    ))}
                </select>
              </label>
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

            <div className="flex items-center gap-2">
              <button
                className={`${styles.primary_button}`}
                onClick={() => navigate("/create-employee")}
              >
                <LiaPlusSquareSolid size={15} />
                <span className="ml-2 max-md:hidden font-medium">New</span>
              </button>
              <button
                className={`${styles.primary_button}`}
                onClick={() => setAdd(true)}
              >
                <FaFile size={15} />
                <span className="ml-2 max-md:hidden font-medium">Load</span>
              </button>
              <button
                className={`${styles.primary_button}`}
                onClick={() => exportData("employees/export", "Employee_list")}
              >
                <PiExportBold size={15} />
                <span className="ml-2 max-md:hidden font-medium">Export</span>
              </button>
            </div>
          </div>
          <div className="table-wrapper max-h-[65vh] overflow-auto bg-white rounded-sm shadow-sm">
            {/* <div className="overflow-auto"> */}
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th} border`}>No</th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("staff_id")}
                    >
                      <span>Staff ID</span>
                      {sortField === "staff_id" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("lastname")}
                    >
                      Last Name
                      {sortField === "lastname" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("firstname")}
                    >
                      First Name
                      {sortField === "firstname" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("other_names")}
                    >
                      Other Name
                      {sortField === "other_names" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("date_of_birth")}
                    >
                      Date of Birth
                      {sortField === "date_of_birth" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("gender")}
                    >
                      Gender
                      {sortField === "gender" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("marital_status")}
                    >
                      Marital Status
                      {sortField === "marital_status" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("phone_number_1")}
                    >
                      Phone Number
                      {sortField === "phone_number_1" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span className={`${styles.sort_span}`}>
                      Qualifications
                      {sortField === "qualifications" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("email")}
                    >
                      Office Email
                      {sortField === "email" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("personal_email")}
                    >
                      Personal Email
                      {sortField === "personal_email" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("ghana_card_number")}
                    >
                      Ghana Card Number
                      {sortField === "ghana_card_number" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("ssnit_number")}
                    >
                      SSNIT Number
                      {sortField === "ssnit_number" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("ssnit_tier2_number")}
                    >
                      Tier 2 Number
                      {sortField === "ssnit_tier2_number" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("ssnit_tier3_number")}
                    >
                      Tier 3 Number
                      {sortField === "ssnit_tier3_number" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("tin_number")}
                    >
                      TIN
                      {sortField === "tin_number" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("bank")}
                    >
                      Bank Name
                      {/* {sortField === "bank" &&
                        (sortOrder === "asc" ? "↑" : "↓")} */}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("bank_branch")}
                    >
                      Bank Branch
                      {/* {sortField === "bank_branch" &&
                        (sortOrder === "asc" ? "↑" : "↓")} */}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("bank_account_number")}
                    >
                      Bank Account Number
                      {sortField === "bank_account_number" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("bank_account_name")}
                    >
                      Bank Account Name
                      {sortField === "bank_account_name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("nok_name")}
                    >
                      <span title="Next of King Name">NOK Name</span>
                      {sortField === "nok_name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("nok_relationship")}
                    >
                      <span title="Next of King Relationship">
                        NOK Relationship
                      </span>
                      {sortField === "nok_relationship" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("nok_phone")}
                    >
                      <span title="Next of King Phone">NOK Phone</span>
                      {sortField === "nok_phone" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("nok_email")}
                    >
                      <span title="Next of King Email">NOK Email</span>
                      {sortField === "nok_email" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("emergency_contact_name")}
                    >
                      Emergency Name
                      {sortField === "emergency_contact_name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("emergency_contact_name")}
                    >
                      Emergency Phone
                      {sortField === "emergency_contact_number" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() =>
                        handleSort("emergency_contact_relationship")
                      }
                    >
                      Emergency Relationship
                      {sortField === "emergency_contact_relationship" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("country")}
                    >
                      Country
                      {sortField === "country" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span className={`${styles.sort_span}`}>Entity</span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span className={`${styles.sort_span}`}>Designation</span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("gra_employment_type")}
                    >
                      Employment Assignment
                      {/* {sortField === "gra_employment_type" &&
                        (sortOrder === "asc" ? "↑" : "↓")} */}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("gra_position")}
                    >
                      Employee Type (Position)
                      {/* {sortField === "gra_position" &&
                        (sortOrder === "asc" ? "↑" : "↓")} */}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("residency")}
                    >
                      Residency
                      {/* {sortField === "residency" &&
                        (sortOrder === "asc" ? "↑" : "↓")} */}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("hire_start_date")}
                    >
                      Hire Date
                      {sortField === "hire_start_date" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("hire_end_date")}
                    >
                      End Date
                      {sortField === "hire_end_date" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("grade")}
                    >
                      Rank
                      {sortField === "grade" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span} justify-end`}
                      onClick={() => handleSort("hourly_rate")}
                    >
                      Hourly Rate
                      {sortField === "hourly_rate" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span} justify-end`}
                      onClick={() => handleSort("basic_salary")}
                    >
                      Monthly Salary
                      {sortField === "basic_salary" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("status")}
                    >
                      Status
                      {sortField === "status" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.wide_tb_th} border`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("wage_type")}
                    >
                      Wage Type
                      {sortField === "wage_type" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span className={`${styles.sort_span}`}>
                      Allowable Leave Days
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th} border`}>
                    <span className={`${styles.sort_span}`}>
                      Rem. Leave Days
                    </span>
                  </th>
                  <th className="text-center p-[15px] min-w-[150px]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {employeeListData && employeeListData?.data?.length > 0 ? (
                  employeeListData.data.map((employee: any, i: any) => (
                    <tr
                      key={i}
                      className={`${
                        i % 2 === 0
                          ? `${
                              employee.status === "Separated"
                                ? "bg-red-200"
                                : "bg-white"
                            }`
                          : "bg-gray-50"
                      } hover:bg-gray-100 hover:cursor-pointer ${
                        employee.status === "Separated" &&
                        "bg-red-200 hover:bg-red-100"
                      }`}
                      // onClick={() => navigate(`/edit-employee/${employee._id}`)}
                      title="Click edit employee"
                    >
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {(page - 1) * limit + i + 1}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.staff_id}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.lastname}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.firstname}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.other_names}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee?.date_of_birth &&
                          formatDate2(employee?.date_of_birth)}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.gender}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.marital_status &&
                          capitalizeFirstLetter(employee.marital_status)}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.phone_number_1}
                      </td>
                      <td className={`${styles.td} border`}>
                        <span className="flex gap-4">
                          <span
                            className="border border-[#1E3A8A] text-[#1E3A8A] hover:text-[#fff] flex items-center py-[5px] px-3 rounded-full hover:bg-[#1E3A8A] transition-all duration-300 cursor-pointer"
                            title="Edit"
                            onClick={() => handleViewQualification(employee)}
                          >
                            <MdCastForEducation size={14} className="" />
                          </span>
                        </span>
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.email}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.personal_email}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.ghana_card_number}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.ssnit_number}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.ssnit_tier2_number}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.ssnit_tier3_number}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.tin_number}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.bank}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.bank_branch}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.bank_account_number}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.bank_account_name}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.nok_name}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.nok_relationship}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.nok_phone || employee.nok_phone_number}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.nok_email}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.emergency_contact_name}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.emergency_contact_number}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {capitalizeFirstLetter(
                          employee.emergency_contact_relationship
                        ) || ""}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.country}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.entity}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {capitalizeFirstLetter(employee?.entity_designation) ||
                          ""}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.gra_employment_type &&
                          capitalizeFirstLetter(employee.gra_employment_type)}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.gra_position &&
                          capitalizeFirstLetter(employee.gra_position)}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.gra_resident ? "Resident" : "Non-Resident"}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.hire_start_date &&
                          formatDate2(employee.hire_start_date)}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.hire_end_date &&
                          formatDate2(employee?.hire_end_date)}
                      </td>
                      <td
                        className={`${styles.td} border truncate-25`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.grade}
                      </td>
                      <td
                        className={`${styles.td} border text-right`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {formatNumber(employee.hourly_rate) || "0.00"}
                      </td>
                      <td
                        className={`${styles.td} border text-right`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {formatNumber(employee.basic_salary) || "0.00"}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.status}
                      </td>
                      <td className={`${styles.td} border`}>
                        {capitalizeFirstLetter(employee.wage_type)}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.allowable_leave_days}
                      </td>
                      <td
                        className={`${styles.td} border`}
                        onClick={() =>
                          navigate(`/edit-employee/${employee._id}`)
                        }
                      >
                        {employee.remaining_leave_days}
                      </td>
                      <td className="text-center border">
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                            title="Edit"
                            onClick={() =>
                              navigate(`/edit-employee/${employee._id}`)
                            }
                          >
                            <FaEdit size={14} className="" />
                          </span>
                          <span
                            className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                            title="Delete"
                            onClick={() => handleDeleteButtonClick(employee)}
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
                      <span className="text-red-500 font-extrabold">
                        No data
                      </span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex  mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={employeeListData && employeeListData.totalCount}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
      {/* </div> */}
    </>
  );
};

export default ListEmployees;
