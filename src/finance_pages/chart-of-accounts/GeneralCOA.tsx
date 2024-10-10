import { useState } from "react";
import { useSegmentsCodesQuery } from "../../redux/features/finance/chart_of_accounts";
import { Pagination } from "antd";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { FaEdit } from "react-icons/fa";
import { styles } from "../../styles";
import { LiaPlusSquareSolid } from "react-icons/lia";
import SetSegmentRules from "./SetSegmentRules";
import CustomModal from "../../utils/CustomModal";
import SetSegmentCodes from "./SetSegmentCodes";
import { useParams } from "react-router-dom";
import Swal from "sweetalert2";

const segmentDisplayNames = {
  project: "Project",
  location: "location",
  fund: "Fund",
  "natural-account": "Natural Account",
  "cash-point": "Cash Point",
  "cost-center": "Cost Center",
};

const segmentParams = {
  project: "project",
  location: "location",
  fund: "fund",
  "natural-account": "naturalAccount",
  "cash-point": "cashPoint",
  "cost-center": "costCenter",
};

const GeneralCOA = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [setRules, setSetRules] = useState(false);
  const [add, setAdd] = useState(false);

  const { segment } = useParams();

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, refetch } = useSegmentsCodesQuery({
    page,
    limit,
    segment: segmentParams[segment],
    searchTerm,
  });

  const rule = data?.data?.data?.rule;

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={SetSegmentCodes}
          data={rule}
          refetch={refetch}
        />
      )}
      {setRules && (
        <CustomModal
          open={setRules}
          setOpen={setSetRules}
          Component={SetSegmentRules}
          data={segmentParams[segment] || segment}
          refetch={refetch}
        />
      )}
      <div className="pt-4 px-2">
        <h1 className="text-lg mb-3 font-bold">
          Manage {segmentDisplayNames[segment]} Codes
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
                className={`w-full text-[14px] px-[1rem] py-1.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#39afd1] transition duration-200`}
              />
              <AiOutlineSearch
                size={18}
                className="absolute right-3 top-[50%] transform -translate-y-1/2 text-gray-500"
              />
            </div>
            <button
              className={`${styles.primary_button}`}
              onClick={() => {
                if (!rule) {
                  Swal.fire({
                    title: "Action Required",
                    text: "You must set the value rules for this segment before creating a new code.",
                    icon: "warning",
                    confirmButtonColor: "#727cf5",
                    showConfirmButton: true,
                  });
                } else {
                  setAdd(true);
                }
              }}
            >
              <LiaPlusSquareSolid size={18} />
              <span className="ml-2 max-md:hidden font-medium">New Code</span>
            </button>
          </div>
          <div className="table-wrapper max-h-[50vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th}`}>No</th>
                  <th className={`${styles.th}`}>Code</th>
                  <th className={`${styles.th}`}>Description</th>
                  <th className={`${styles.th} !text-center hidden`}>Action</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {data?.data && data.data.data?.segment_items?.length > 0 ? (
                  data.data.data?.segment_items?.map((coa: any, index: any) => (
                    <tr
                      key={index}
                      className={`${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100`}
                    >
                      <td className={`${styles.td}`}>
                        {(page - 1) * limit + index + 1}
                      </td>
                      <td className={`${styles.td}`}>{coa?.code}</td>
                      <td className={`${styles.td}`}>{coa?.description}</td>
                      <td className={`${styles.td} hidden`}>
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                            title="Edit"
                            //   onClick={() => handleEditPopUp(bank)}
                          >
                            <FaEdit size={14} className="" />
                          </span>
                          <span
                            className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                            title="Delete"
                            //   onClick={() => handleDeleteButtonClick(bank)}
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
          <div className="flex  mt-4 justify-between">
            <Pagination
              current={page}
              pageSize={limit}
              total={data?.data && data.data?.totalCount}
              onChange={handleChangePage}
              showSizeChanger={false}
            />
            <div className="bg-white border shadow-sm p-2 w-[200px] max-sm:w-full text-red-500 font-extrabold space-y-2">
              <h3 className="text-lg">Value Set</h3>
              <hr />
              {rule ? (
                <>
                  <p>
                    Type:{" "}
                    {rule && rule?.type == "number"
                      ? "Number"
                      : rule?.type == "string"
                      ? "Text"
                      : "-"}
                  </p>
                  {rule && rule?.type == "number" && (
                    <>
                      <p>Min Value: {rule.min || "-"}</p>
                      <p>Max Value: {rule.max || "-"}</p>
                    </>
                  )}

                  {rule && rule?.type == "string" && (
                    <p>Max Size: {rule.length || "-"}</p>
                  )}
                </>
              ) : (
                <div>
                  <button
                    className={`${styles.primary_button} !bg-emerald-600 hover:-translate-y-[0px]`}
                    onClick={() => setSetRules(true)}
                  >
                    <span className="ml-2 font-medium">Set Segment Rules</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default GeneralCOA;
