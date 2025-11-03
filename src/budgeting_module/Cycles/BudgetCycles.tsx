import { useState } from "react";
import { PageTitle } from "../../utils/PageTitle";
import {
  AiFillDelete,
  AiOutlineLock,
  AiOutlineSearch,
  AiOutlineUnlock,
} from "react-icons/ai";
import { styles } from "../../styles";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { FaEdit } from "react-icons/fa";
import {
  capitalizeFirstLetter,
  formatDate,
  formatDate2,
} from "../../utils/helperFunction";
import { Pagination } from "antd";
import EditModal from "../../utils/EditModal";
import CustomModal from "../../utils/CustomModal";
import AddCycles from "./AddCycles";
import EditCycles from "./EditCycles";

const data = [
  {
    name: "Cycle 1",
    start_date: "2024-04-04T09:07:00.324+00:00",
    end_date: "2024-04-04T09:07:00.324+00:00",
    description:
      "The quick brown fox jumped over the lazy dogs The quick brown fox jumped over the lazy dogs",
  },
  {
    name: "Cycle 2",
    start_date: "2024-04-04T09:07:00.324+00:00",
    end_date: "2024-04-04T09:07:00.324+00:00",
    description: "The quick brown fox jumped over the lazy dogs",
  },
  {
    name: "Cycle 3",
    start_date: "2024-04-04T09:07:00.324+00:00",
    end_date: "2024-04-04T09:07:00.324+00:00",
    description: "The quick brown fox jumped over the lazy dogs",
  },
  {
    name: "Cycle 4",
    start_date: "2024-04-04T09:07:00.324+00:00",
    end_date: "2024-04-04T09:07:00.324+00:00",
    description: "The quick brown fox jumped over the lazy dogs",
  },
];

const BudgetCycles = () => {
  PageTitle("Cycles | Budget");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [cycle, setCycle] = useState("");

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleEditPopUp = (bank: any) => {
    setCycle(bank);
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

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddCycles}
          // refetch={refetch}
        />
      )}
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditCycles}
          itemData={cycle}
          // refetch={refetch}
        />
      )}

      <div className="pt-4 px-2">
        <h1 className="text-lg mb-3 font-bold">Budget Cycles</h1>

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
              <span className="ml-2 max-md:hidden font-medium">New Cycle</span>
            </button>
          </div>

          <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th}`}>No</th>
                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("name")}
                    >
                      <span>Cycle Name</span>
                      {sortField === "name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("start_date")}
                    >
                      <span>Start Date</span>
                      {sortField === "start_date" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("end_date")}
                    >
                      <span>End Date</span>
                      {sortField === "end_date" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("description")}
                    >
                      <span>Description</span>
                      {sortField === "description" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("status")}
                    >
                      <span>Status</span>
                      {sortField === "status" &&
                        (sortOrder === "status" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("closedAt")}
                    >
                      <span>Closed At</span>
                      {sortField === "closedAt" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("create_by")}
                    >
                      <span>Created By</span>
                      {sortField === "created_by" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("createdAt")}
                    >
                      <span>Created At</span>
                      {sortField === "createdAt" &&
                        (sortOrder === "createdAt" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("updatedAt")}
                    >
                      <span>Updated At</span>
                      {sortField === "updatedAt" &&
                        (sortOrder === "createdAt" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.th} text-center`}>Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {data && data?.length > 0 ? (
                  data?.map((cycle: any, index: any) => (
                    <tr
                      key={index}
                      className={`${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100`}
                    >
                      <td className={`${styles.td}`}>
                        {(page - 1) * limit + index + 1}
                      </td>
                      <td className={`${styles.td}`}>
                        {capitalizeFirstLetter(cycle.name)}
                      </td>
                      <td className={`${styles.td}`}>
                        {formatDate2(cycle.start_date)}
                      </td>

                      <td className={`${styles.td}`}>
                        {formatDate2(cycle.end_date)}
                      </td>
                      <td className={`${styles.td} `}>
                        <span className={``} title={cycle.description}>
                          {cycle?.description?.length > 20
                            ? cycle.description?.slice(0, 20) + "..."
                            : cycle.description}
                        </span>
                      </td>

                      <td className={`${styles.td}`}>
                        {capitalizeFirstLetter(cycle.name)}
                      </td>
                      <td className={`${styles.td}`}>
                        {formatDate(cycle.start_date)}
                      </td>

                      <td className={`${styles.td}`}>
                        {capitalizeFirstLetter(cycle.name)}
                      </td>
                      <td className={`${styles.td}`}>
                        {formatDate(cycle.start_date)}
                      </td>

                      <td className={`${styles.td}`}>
                        {formatDate(cycle.start_date)}
                      </td>

                      <td className={`${styles.td}`}>
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                            title="Edit"
                            onClick={() => handleEditPopUp(cycle)}
                          >
                            <FaEdit size={14} className="" />
                          </span>
                          <span
                            className="border font-extrabold border-green-500 text-green-500 hover:text-[white] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-green-500 transition-all duration-300 cursor-pointer"
                            title="Open Cycle"
                            // onClick={() => handleHeadPopUp(department)}
                          >
                            <AiOutlineUnlock size={14} className="" />
                          </span>
                          <span
                            className="border font-extrabold border-red-500 text-red-500 hover:text-[white] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-red-500 transition-all duration-300 cursor-pointer"
                            title="Close Cycle"
                            // onClick={() => handleHeadPopUp(department)}
                          >
                            <AiOutlineLock size={14} className="" />
                          </span>
                          <span
                            className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                            title="Delete"
                            // onClick={() =>
                            //   handleDeleteButtonClick(department)
                            // }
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
              total={data && 1}
              onChange={handleChangePage}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default BudgetCycles;
