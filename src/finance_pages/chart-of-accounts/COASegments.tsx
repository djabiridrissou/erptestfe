import { useSegmentsListQuery } from "../../redux/features/finance/chart_of_accounts";
import { styles } from "../../styles";
import { MdViewList } from "react-icons/md";
import { Outlet, useNavigate } from "react-router-dom";

const segmentDisplayNames = {
  project: "Project",
  location: "Location",
  fund: "Fund",
  naturalAccount: "Natural Account",
  cashPoint: "Cash Point",
  costCenter: "Cost Center",
};

const segmentRoutes = {
  project: "project",
  location: "location",
  fund: "fund",
  naturalAccount: "natural-account",
  cashPoint: "cash-point",
  costCenter: "cost-center",
};

const COASegments = () => {
  const { data } = useSegmentsListQuery({});

  const navigate = useNavigate();

  return (
    <div className="pt-4 px-2">
      <h1 className="text-lg mb-3 font-bold">Chart of Accounts Segments</h1>

      <div className="bg-white p-4">
        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead}`}>
              <tr className="">
                <th className={`${styles.th}`}>No.</th>
                <th className={`${styles.th}`}>Segment Name</th>
                <th className={`${styles.th} !text-center`}>Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {data && data.data?.length > 0 ? (
                data.data.map((segment: any, index: any) => (
                  <tr
                    key={index}
                    className={`${
                      index % 2 === 0 ? "bg-white" : "bg-slate-50"
                    } hover:bg-gray-100 cursor-pointer`}
                    onClick={() => navigate(segmentRoutes[segment])}
                  >
                    <td className={`${styles.td}`}>{index + 1}</td>
                    <td className={`${styles.td}`}>
                      {segmentDisplayNames[segment] || segment}
                    </td>
                    <td className={`${styles.td}`}>
                      <span className="flex items-center justify-center gap-4">
                        <span
                          className="border border-teal-500 text-teal-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-teal-500 transition-all duration-300 cursor-pointer"
                          title="View Codes"
                          onClick={() => navigate(segmentRoutes[segment])}
                        >
                          <MdViewList size={14} className="" />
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
      </div>
    </div>
  );
};

export default COASegments;
