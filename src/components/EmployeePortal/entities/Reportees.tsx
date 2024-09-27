import { useState } from "react";
import {
  useEntityReporteesQuery,
  useEntityStaffsQuery,
} from "../../../redux/features/employee-portal-api/entityApi";
import { Pagination } from "antd";
import { styles } from "../../../styles";

const Reportees = ({ entity_id }: any) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, isLoading } = useEntityReporteesQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    entity_id,
  });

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
      <div className="px-2 bg-white">
        <div className="p-2">
          <h1 className="mb-2 font-bold max-sm:text-xs">
            Subordinate Entities{" "}
          </h1>
          <div className="flex justify-end mb-2">
            <div className="flex w-[40%]">
              <input
                type="text"
                name="search"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
                placeholder="Search..."
                className={`w-full text-[14px] px-[0.75rem] border border-gray-400 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.2px] focus:ring-gray-300 focus:border-gray-400`}
              />
            </div>
          </div>
          <div className="table-wrapper max-h-[35vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead} max-sm:text-[13px]`}>
                <tr className="">
                  <th className="text-center">No</th>
                  <th className={`${styles.th}`}>
                    <span
                      className={`${styles.sort_span} !gap-1`}
                      onClick={() => handleSort("name")}
                    >
                      <span>Name</span>
                      {sortField === "name" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                  <th className={`${styles.th}`}>
                    <span
                      className={`${styles.sort_span} !gap-1`}
                      onClick={() => handleSort("designation")}
                    >
                      <span>Designation</span>
                      {sortField === "designation" &&
                        (sortOrder === "asc" ? "↑" : "↓")}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="text-sm max-sm:text-xs">
                {data && data?.data?.length > 0 ? (
                  data?.data?.map((department: any, index: any) => (
                    <tr
                      key={index}
                      className={index % 2 === 0 ? "bg-white" : "bg-slate-50"}
                    >
                      <td className={`${styles.td}`}>
                        {(page - 1) * limit + index + 1}
                      </td>
                      <td className={`${styles.td}`}>{department.name}</td>
                      <td className={`${styles.td}`}>
                        {department.designation}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="border-y text-center py-2" colSpan={12}>
                      <span className="text-red-500">No subordinates</span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex mt-3 justify-between">
            <div className="flex gap-1 items-center">
              <span className="max-md:hidden">Rows</span>
              <select
                name="limit"
                id="limit"
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value))}
                className={`text-[12px] px-[1rem] py-[0.2rem] border border-gray-400 rounded-[0.25rem] shadow-md placeholder-[#8391a2] focus:ring-[0.3px] focus:ring-gray-300 focus:border-gray-500`}
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <Pagination
              current={page}
              pageSize={limit}
              total={data && data.totalCount}
              onChange={handleChangePage}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Reportees;
