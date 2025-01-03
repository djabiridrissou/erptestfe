import { useParams } from "react-router-dom";
import { useFetchProjectBudgetQuery } from "../redux/features/finance/budget";
import { exportProjectsData, formatNumber } from "../utils/helperFunction";
import { styles } from "../styles";
import Loader from "../components/Loader";
import { PiExportBold } from "react-icons/pi";

interface ItemData {
  costCode: string;
  costCodeName: string;
  totalBudget: number;
  percentage: number;
  totalBudgetUsed: number;
  budgetUsedPercentage: number;
  budgetBalance: number;
  budgetBalancePercentage: number;
  _id: string;
}
const FinalBudget = () => {
  return (
    <div>
      <ItemTable />
    </div>
  );
};

const ItemTable = () => {
  const { id: project_id } = useParams();

  const { data, isLoading } = useFetchProjectBudgetQuery({ project_id });

  const projectName = data?.data[0]?.project_id?.description || "";

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="bg-white p-2 mb-3">
      <h1 className="text-lg mb-3 font-medium text-black">Project Budget</h1>

      <div className="flex justify-end mb-2">
        <button
          className="flex items-center text-xs bg-gray-800 text-white px-4 py-2 rounded-lg shadow hover:bg-gray-700 transition"
          onClick={() =>
            exportProjectsData(
              `budget-input/breakdown-file?project_id=${project_id}`,
              `${projectName.toUpperCase()} PROJECT BUDGET  SHEET`
            )
          }
        >
          <PiExportBold size={12} />
          <span className="ml-2 hidden sm:block font-medium">Export</span>
        </button>
      </div>

      <div className="table-wrapper max-h-[58vh] overflow-auto bg-white rounded-sm shadow-sm">
        <table className={`${styles.table} border-collapse`}>
          <thead className={`${styles.thead} text-xs`}>
            <tr>
              <th
                className={`${styles.wide_tb_th} border`}
                style={{
                  position: "sticky",
                  left: 0,
                  zIndex: 10,
                  background: "#fff",
                }}
              >
                Description
              </th>
              <th
                className={`${styles.th} border`}
                style={{
                  position: "sticky",
                  left: 120,
                  zIndex: 10,
                  background: "#fff",
                }}
              >
                <span className="flex flex-col items-center">
                  Cost
                  <span>Code</span>
                </span>{" "}
              </th>
              <th
                className={`${styles.wide_tb_th} text-right border`}
                style={{
                  position: "sticky",
                  left: 240,
                  zIndex: 10,
                  background: "#fff",
                }}
              >
                Total Budget ($)
              </th>
              <th
                className={`${styles.wide_tb_th} border text-center`}
                style={{
                  position: "sticky",
                  left: 360,
                  zIndex: 10,
                  background: "#fff",
                }}
              >
                %
              </th>
              <th className={`${styles.wide_tb_th} border text-right`}>
                <span className="flex flex-col items-center">
                  Total
                  <span>Budget Used ($)</span>
                </span>
              </th>
              <th className={`${styles.wide_tb_th} border text-center`}>%</th>
              <th className={`${styles.wide_tb_th} border text-right`}>
                Budget Balance ($)
              </th>
              <th className={`${styles.wide_tb_th} border  text-center`}>%</th>
            </tr>
          </thead>

          <tbody className="text-xs">
            {data?.data[0]?.sections[0]?.items?.map(
              (item: ItemData, i: number) => (
                <tr
                  key={item.costCode}
                  className={`${
                    i % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 hover:cursor-pointer `}
                >
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 0,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                    }}
                  >
                    {item.costCodeName}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 120,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                    }}
                  >
                    {item.costCode}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 240,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                      textAlign: "right",
                    }}
                  >
                    {formatNumber(item?.totalBudget) || "-"}
                  </td>
                  <td
                    className="p-2 border text-center"
                    style={{
                      position: "sticky",
                      left: 360,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                      textAlign: "center",
                    }}
                  >
                    {Math.round(item?.percentage) + "%" || "-"}
                  </td>
                  <td className="p-2 border text-right">
                    {formatNumber(item?.totalBudgetUsed) || "-"}
                  </td>
                  <td className="p-2 border text-center">
                    {Math.round(item?.budgetUsedPercentage) + "%" || "-"}
                  </td>
                  <td className="p-2 border text-right">
                    {formatNumber(item?.budgetBalance) || "-"}
                  </td>
                  <td className="p-2 border text-center">
                    {Math.round(item?.budgetBalancePercentage) + "%" || "-"}
                  </td>
                </tr>
              )
            )}
          </tbody>

          {/* the first section sub total tbody */}
          <tbody>
            <tr className="border-2 border-y-[#d1d5db] font-medium bg-amber-50">
              <td
                className={`${styles.td} border text-base`}
                style={{
                  position: "sticky",
                  left: 0,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              >
                Sub Total
              </td>
              <td
                className={`${styles.td} text-right border text-base`}
                style={{
                  position: "sticky",
                  left: 120,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              ></td>
              <td
                className={`${styles.td} text-right border text-base`}
                style={{
                  position: "sticky",
                  left: 240,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              >
                {formatNumber(data?.data[0]?.sections[0]?.totals?.budget) ||
                  "-"}
              </td>
              <td
                className={`${styles.td} text-right border text-base`}
                style={{
                  position: "sticky",
                  left: 360,
                  zIndex: 10,
                  background: "#fffbeb",
                  textAlign: "center",
                }}
              >
                {(data?.data[0]?.sections[0]?.totals?.percentage &&
                  Math.round(data?.data[0]?.sections[0]?.totals?.percentage) +
                    "%") ||
                  "-"}
              </td>
              <td className={`${styles.td} text-right border text-base`}>
                {formatNumber(data?.data[0]?.sections[0]?.budgetUsed) || "-"}
              </td>

              <td className={`${styles.td} text-center border text-base`}>
                {data?.data[0]?.sections[0]?.totals?.budgetUsedPercentage &&
                  Math.round(
                    data?.data[0]?.sections[0]?.totals?.budgetUsedPercentage
                  ) + "%"}
              </td>

              <td className={`${styles.td} text-right border text-base`}>
                {formatNumber(
                  data?.data[0]?.sections[0]?.totals?.budgetBalance
                ) || "-"}
              </td>

              <td className={`${styles.td} text-center border text-base`}>
                {(data?.data[0]?.sections[0]?.totals?.budgetBalancePercentage &&
                  Math.round(
                    data?.data[0]?.sections[0]?.totals?.budgetBalancePercentage
                  ) + "%") ||
                  "-"}
              </td>
            </tr>
          </tbody>

          <tbody className="text-xs">
            {data?.data[0]?.sections[1]?.items?.map(
              (item: ItemData, i: number) => (
                <tr
                  key={item._id}
                  className={`${
                    i % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 hover:cursor-pointer `}
                >
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 0,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                    }}
                  >
                    {item.costCodeName}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 120,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                    }}
                  >
                    {item.costCode}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 240,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                      textAlign: "right",
                    }}
                  >
                    {formatNumber(item?.totalBudget) || "-"}
                  </td>
                  <td
                    className="p-2 border text-center"
                    style={{
                      position: "sticky",
                      left: 360,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                      textAlign: "center",
                    }}
                  >
                    {Math.round(item?.percentage) + "%" || "-"}
                  </td>
                  <td className="p-2 border text-right">
                    {formatNumber(item?.totalBudgetUsed) || "-"}
                  </td>
                  <td className="p-2 border text-center">
                    {Math.round(item?.budgetUsedPercentage) + "%" || "-"}
                  </td>
                  <td className="p-2 border text-right">
                    {formatNumber(item?.budgetBalance) || "-"}
                  </td>
                  <td className="p-2 border text-center">
                    {Math.round(item?.budgetBalancePercentage) + "%" || "-"}
                  </td>
                </tr>
              )
            )}
          </tbody>

          {/* the second section sub total tbody */}
          <tbody>
            <tr className="border-2 border-y-[#d1d5db] font-medium bg-amber-50">
              <td
                className={`${styles.td} border text-base`}
                style={{
                  position: "sticky",
                  left: 0,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              >
                Sub Total
              </td>
              <td
                className={`${styles.td} text-right border text-base`}
                style={{
                  position: "sticky",
                  left: 120,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              ></td>
              <td
                className={`${styles.td} text-right border  text-base`}
                style={{
                  position: "sticky",
                  left: 240,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              >
                {formatNumber(data?.data[0]?.sections[1]?.totals?.budget) ||
                  "-"}
              </td>
              <td
                className={`${styles.td} text-right border text-base`}
                style={{
                  position: "sticky",
                  left: 360,
                  zIndex: 10,
                  background: "#fffbeb",
                  textAlign: "center",
                }}
              >
                {(data?.data[0]?.sections[1]?.totals?.percentage &&
                  Math.round(data?.data[0]?.sections[1]?.totals?.percentage) +
                    "%") ||
                  "-"}
              </td>

              <td className={`${styles.td} text-right border text-base`}>
                {formatNumber(data?.data[0]?.sections[1]?.budgetUsed) || "-"}
              </td>

              <td className={`${styles.td} text-center border text-base`}>
                {(data?.data[0]?.sections[1]?.totals?.budgetUsedPercentage &&
                  Math.round(
                    data?.data[0]?.sections[1]?.totals?.budgetUsedPercentage
                  ) + "%") ||
                  "-"}
              </td>

              <td className={`${styles.td} text-right border text-base`}>
                {formatNumber(
                  data?.data[0]?.sections[1]?.totals?.budgetBalance
                ) || "-"}
              </td>
              <td className={`${styles.td} text-center border text-base`}>
                {(data?.data[0]?.sections[1]?.totals?.budgetBalancePercentage &&
                  Math.round(
                    data?.data[0]?.sections[1]?.totals?.budgetBalancePercentage
                  ) + "%") ||
                  "-"}
              </td>
            </tr>
          </tbody>
          {/* Tender price total row */}
          <tbody>
            <tr className="border-4 border-y-[#d1d5db] font-bold bg-green-50">
              <th
                className={`${styles.td} border text-lg`}
                style={{
                  position: "sticky",
                  left: 0,
                  zIndex: 10,
                  background: "#f0fdf4",
                }}
              >
                Total
              </th>
              <td
                className={`${styles.td} border text-lg`}
                style={{
                  position: "sticky",
                  left: 120,
                  zIndex: 10,
                  background: "#f0fdf4",
                }}
              ></td>
              <td
                className={`${styles.td} border text-right text-lg`}
                style={{
                  position: "sticky",
                  left: 240,
                  zIndex: 10,
                  background: "#f0fdf4",
                }}
              >
                {formatNumber(data?.data[0]?.totals?.totalBudget) || "-"}
              </td>
              <td
                className={`${styles.td} text-center border text-lg`}
                style={{
                  position: "sticky",
                  left: 360,
                  zIndex: 10,
                  background: "#f0fdf4",
                  textAlign: "center",
                }}
              >
                {(data?.data[0]?.totals?.totalPercentage &&
                  Math.round(data?.data[0]?.totals?.totalPercentage) + "%") ||
                  "-"}
              </td>
              <td
                className={`${styles.td} text-right border text-lg`}
                style={{
                  position: "sticky",
                  left: 360,
                  zIndex: 10,
                  background: "#f0fdf4",
                  textAlign: "right",
                }}
              >
                {formatNumber(data?.totals?.totalBudgetUsed) || "-"}
              </td>

              <td className={`${styles.td} text-center border text-lg`}>
                {(data?.data[0]?.totals?.totalBudgetUsedPercentage &&
                  Math.round(data?.data[0]?.totals?.totalBudgetUsedPercentage) +
                    "%") ||
                  "-"}
              </td>

              <td className={`${styles.td} text-right border  text-lg`}>
                {formatNumber(data?.data[0]?.totals?.totalBudgetBalance) || "-"}
              </td>
              <td className={`${styles.td} text-center border  text-lg`}>
                {(data?.data[0]?.totals?.totalBudgetBalancePercentage &&
                  Math.round(
                    data?.data[0]?.totals?.totalBudgetBalancePercentage
                  ) + "%") ||
                  "-"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FinalBudget;
