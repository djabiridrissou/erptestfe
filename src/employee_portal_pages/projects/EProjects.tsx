import { useState } from "react";
import { PageTitle } from "../../utils/PageTitle";
import { AiOutlineSearch } from "react-icons/ai";
import { styles } from "../../styles";
import { capitalizeFirstLetter, formatDate2 } from "../../utils/helperFunction";
import { Pagination } from "antd";
// import { useProjectsListQuery } from "../../redux/features/finance/projects";
import { useNavigate } from "react-router-dom";
import { useProjectsListQuery } from "../../redux/features/employee-portal-api/projects";

interface IProjectsData {
  _id: string;
  description: string;
  type: string;
  customer_name: string;
  expected_start: string;
  expected_closure: string;
  contract_total: 5000;
  currency: string;
  geo_location: string;
  percentage_completion: number;
  remaining_days: number;
  created_by: string;
  updated_by: string;
  status: string;
  documents: [];
  project_code: string;
  budgeted_amount: string;
  propose_fees: string;
  createdAt: string;
  updatedAt: string;
}

const EProjects = () => {
  PageTitle("Projects");
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  const { data, refetch } = useProjectsListQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
  });

  const handleChangePage = (page: any) => {
    setPage(page);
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
                className={`w-full text-[14px] px-[1rem] py-[0.5rem] border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#39afd1] focus:border-transparent transition duration-200`}
              />
              <AiOutlineSearch
                size={18}
                className="absolute right-3 top-[50%] transform -translate-y-1/2 text-gray-500"
              />
            </div>
          </div>

          <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th}`}>No</th>
                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("project_code")}
                    >
                      <span>Project ID</span>
                      {sortField === "project_code" &&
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
                      onClick={() => handleSort("type")}
                    >
                      <span>Type</span>
                      {sortField === "type" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("customer_name")}
                    >
                      <span>Customer Name</span>
                      {sortField === "customer_name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("expected_start")}
                    >
                      <span>Expected Start</span>
                      {sortField === "expected_start" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("expected_closure")}
                    >
                      <span>Expected Closure</span>
                      {sortField === "expected_closure" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>

                  <th className={`${styles.wide_tb_th}`}>
                    <span
                      className={`${styles.sort_span}`}
                      onClick={() => handleSort("contract_total")}
                    >
                      <span>Location</span>
                      {sortField === "contract_total" &&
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

                  {/* <th className={`${styles.th} text-center`}>Actions</th> */}
                </tr>
              </thead>
              <tbody className="text-sm">
                {data && data?.data?.length > 0 ? (
                  data?.data?.map((item: IProjectsData, index: any) => (
                    <tr
                      key={index}
                      className={`${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100 cursor-pointer`}
                      onClick={() =>
                        navigate(`/employee-portal/project/details/${item._id}`)
                      }
                    >
                      <td className={`${styles.td}`}>
                        {(page - 1) * limit + index + 1}
                      </td>
                      <td className={`${styles.td}`}>
                        {capitalizeFirstLetter(item.project_code)}
                      </td>
                      <td className={`${styles.td} `}>
                        <span className={``} title={item.description}>
                          {item?.description?.length > 20
                            ? item.description?.slice(0, 20) + "..."
                            : item.description}
                        </span>
                      </td>
                      <td className={`${styles.td}`}>
                        {capitalizeFirstLetter(item.type)}
                      </td>
                      <td className={`${styles.td}`}>
                        {capitalizeFirstLetter(item.customer_name)}
                      </td>
                      <td className={`${styles.td}`}>
                        {formatDate2(item.expected_start)}
                      </td>
                      <td className={`${styles.td}`}>
                        {formatDate2(item.expected_closure)}
                      </td>
                      <td className={`${styles.td}`}>
                        {capitalizeFirstLetter(item.geo_location)}
                      </td>
                      <td className={`${styles.td}`}>
                        {capitalizeFirstLetter(item.status)}
                      </td>
                      <td className={`${styles.td}`}>
                        {formatDate2(item.createdAt)}
                      </td>
                      <td className={`${styles.td}`}>
                        {formatDate2(item.updatedAt)}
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

export default EProjects;
