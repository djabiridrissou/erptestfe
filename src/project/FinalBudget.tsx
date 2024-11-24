import React, { useState } from "react";
import { formatNumber, transformData } from "../utils/helperFunction";
import { useParams } from "react-router-dom";
import { styles } from "../styles";
import {
  useFetchActivatedPricingScheduleListByProjectIdQuery,
  useFetchFinalBudgetQuery,
} from "../redux/features/finance/pricing_estimate_schedule";

const FinalBudget = () => {
  const { id: project_id } = useParams();
  const [selectedItemId, setSelectedItemId] = useState(null);

  const { data: activatedPricingScheduleByProject } =
    useFetchActivatedPricingScheduleListByProjectIdQuery({ project_id });

  const { data: finalBudgetSchedules } = useFetchFinalBudgetQuery({
    projectScheduleId: activatedPricingScheduleByProject?.data?._id,
  });

  // console.log(transformData(tableData));
  const handleItemClick = (itemId) => {
    setSelectedItemId((prev) => (prev === itemId ? null : itemId));
  };

  return (
    <>
      <div className="bg-gray-100 min-h-screen p-6 flex flex-col items-center">
        <div className="bg-white shadow-xl rounded-lg p-6 w-full max-w-6xl">
          <h1 className="text-2xl font-bold text-gray-800 mb-8 text-center">
            Budget & Performance
          </h1>

          <table className="w-full border-collapse border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left py-3 px-4 border-b text-gray-700 font-bold">
                  Estimate Schedules
                </th>
                <th className="py-3 px-4 border-b text-gray-700 font-bold text-right">
                  Budget Amount ($)
                </th>
                <th className="py-3 px-4 border-b text-gray-700 font-bold text-right">
                  Committed Amount ($)
                </th>
                <th className="py-3 px-4 border-b text-gray-700 font-bold text-right">
                  Actual Amount ($)
                </th>
              </tr>
            </thead>
            <tbody>
              {finalBudgetSchedules?.data?.estimates?.map((item) => (
                <React.Fragment key={item._id}>
                  {/* Main Row */}
                  <tr
                    className={`cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all my-4 border-spacing-4 ${
                      selectedItemId == item._id &&
                      "font-extrabold text-2xl border-4 border-amber-500"
                    }`}
                    onClick={() => handleItemClick(item._id)}
                    hidden={item?.estimate_total == 0}
                  >
                    <td className="py-4 px-4 border-b bg-white font-semibold text-gray-700">
                      <span className="flex gap-3 items-center">
                        {item.estimate_schedule_description}
                      </span>
                    </td>
                    <td className="py-4 px-4 border-b bg-white text-right font-bold">
                      {formatNumber(item?.estimate_total || "0.00")}
                    </td>
                    <td className="py-4 px-4 border-b bg-white text-right font-bold">
                      {formatNumber(
                        item?.estimate_incumberance_total || "0.00"
                      )}
                    </td>
                    <td className="py-4 px-4 border-b bg-white text-right font-bold">
                      {formatNumber(item?.estimate_actual_total || "0.00")}
                    </td>
                  </tr>

                  {/* Details Row */}
                  {selectedItemId === item._id && (
                    <React.Fragment key={item._id}>
                      <tr
                        className={`cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all my-4 border-spacing-4`}
                      >
                        <td colSpan={9} className="py-2 px-4 border-b">
                          <div className="bg-[#f0f9ff] p-4  border rounded shadow">
                            <div className="table-wrapper max-h-[50vh] overflow-y-auto bg-white rounded-sm shadow-sm">
                              <table className={`${styles.table}`}>
                                <thead
                                  className={`${styles.thead} bg-white capitalize`}
                                >
                                  <tr>
                                    <th className={`${styles.th}`}>CC</th>
                                    <th className={`${styles.th}`}>Desc</th>
                                    <th className={`${styles.th}`}>App. Qty</th>
                                    <th className={`${styles.th}`}>Act. Qty</th>
                                    <th className={`${styles.th}`}>Enc. Qty</th>
                                    <th className={`${styles.th}`}>
                                      Unit Cost (Ex)
                                    </th>
                                    <th className={`${styles.th}`}>
                                      App. Total (Ex)
                                    </th>
                                    <th className={`${styles.th}`}>
                                      Act. Total (Ex)
                                    </th>
                                    <th className={`${styles.th}`}>
                                      Enc. Total (Ex)
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {item?.items?.map((estimate, index) => (
                                    <tr
                                      key={index}
                                      className={`${
                                        index % 2 === 0
                                          ? "bg-white"
                                          : "bg-gray-50"
                                      } hover:bg-gray-100 cursor-pointer border-b-2 border-b-gray-300`}
                                    >
                                      {/* Editable cells */}
                                      <td className={`${styles.td}`}>
                                        {estimate?.item_natural_code}
                                      </td>
                                      <td className={`${styles.td}`}>
                                        {estimate?.item_description}
                                      </td>
                                      <td className={`${styles.td}`}>
                                        {estimate?.item_approved_quantity}
                                      </td>
                                      <td className={`${styles.td}`}>
                                        {estimate?.item_actual_quantity}
                                      </td>
                                      <td className={`${styles.td}`}>
                                        {estimate?.item_incumberance_quantity}
                                      </td>
                                      <td className="px-4 py-2">
                                        {formatNumber(
                                          estimate.item_unit_cost
                                        ) || "0.00"}
                                      </td>
                                      <td className={`${styles.td}`}>
                                        {formatNumber(
                                          estimate?.item_approved_total
                                        ) || "0.00"}
                                      </td>
                                      <td className={`${styles.td}`}>
                                        {formatNumber(
                                          estimate?.item_actual_total
                                        ) || "0.00"}
                                      </td>
                                      <td className={`${styles.td}`}>
                                        {formatNumber(
                                          estimate?.item_incumberance_quantity
                                        ) || "0.00"}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </td>
                      </tr>
                    </React.Fragment>
                  )}
                </React.Fragment>
              ))}
              <tr className="font-extrabold">
                <td className="text-xl"></td>
                <td className="text-xl">
                  <span className="flex gap-4 justify-end text-black">
                    <span>
                      {formatNumber(
                        finalBudgetSchedules?.data?.total_amount || "0.00"
                      )}
                    </span>
                  </span>
                </td>
                <td className="text-xl">
                  <span className="flex gap-4 justify-end text-black">
                    <span>
                      {formatNumber(
                        finalBudgetSchedules?.data?.total_incumberance || "0.00"
                      )}
                    </span>{" "}
                  </span>
                </td>
                <td className="text-xl">
                  <span className="flex gap-4 justify-end text-black">
                    <span>
                      {formatNumber(
                        finalBudgetSchedules?.data?.total_actual || "0.00"
                      )}
                    </span>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <br />
        </div>
      </div>
    </>
  );
};

export default FinalBudget;
