import { Pagination } from "antd";
import { useState } from "react";
import { styles } from "../../styles";
import { useDepartmentSegmentCodesQuery } from "../../redux/features/accounts/chart_of_accounts";
import { AiOutlineSearch } from "react-icons/ai";

const DepartmentCodes = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");

  const { data, refetch } = useDepartmentSegmentCodesQuery({
    page,
    limit,
    segment: "costCenter",
    searchTerm,
    sortOrder,
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  return (
    <>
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
              className={`w-full text-[14px] px-[1rem] py-1.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#39afd1] transition duration-200`}
            />
            <AiOutlineSearch
              size={18}
              className="absolute right-3 top-[50%] transform -translate-y-1/2 text-gray-500"
            />
          </div>
        </div>
        <div className="table-wrapper max-h-[50vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead}`}>
              <tr>
                <th className={`${styles.th}`}>No</th>
                <th className={`${styles.th}`}>Department</th>
                <th className={`${styles.th}`}>Unit</th>
                <th className={`${styles.th}`}>Code</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {data?.data?.data?.length > 0 ? (
                data?.data?.data?.map((department, departmentIndex) => (
                  // Map each department
                  <>
                    {department?.units.map((unit, unitIndex) => (
                      <tr
                        key={unit._id}
                        className={`${
                          (departmentIndex + unitIndex) % 2 === 0
                            ? "bg-white"
                            : "bg-white border-y"
                        } hover:bg-gray-100`}
                      >
                        {/* No column */}
                        <td className={`${styles.td}`}>
                          {(page - 1) * limit + departmentIndex + unitIndex + 1}
                        </td>

                        {/* Department Name */}
                        {/* Show the department name only in the first row of each department */}
                        {unitIndex === 0 ? (
                          <td
                            className={`${styles.td} border font-bold`}
                            rowSpan={department.units.length}
                          >
                            {department.name +
                              " " +
                              `(${department?.naturalCode})`}
                          </td>
                        ) : null}

                        {/* Unit Name */}
                        <td className={`${styles.td}`}>{unit.name}</td>

                        {/* Natural Code */}
                        <td className={`${styles.td}`}>{unit.naturalCode}</td>
                      </tr>
                    ))}
                  </>
                ))
              ) : (
                <tr>
                  <td
                    className="text-center py-4 text-red-500 font-bold"
                    colSpan={4}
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
            total={data?.data && data.data?.totalCount}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default DepartmentCodes;
