import { useParams } from "react-router-dom";
import {
  useUpdateBudgetForecastMutation,
  useFetchBudgetForecastTransfersQuery,
  useSpreadBudgetBalanceMutation,
  useFinalizeBudgetSpreadingMutation,
} from "../../redux/features/finance/budget";
import Loader from "../../components/Loader";
import { styles } from "../../styles";
import { formatNumber } from "../../utils/helperFunction";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Input } from "antd";
import toast from "react-hot-toast";
import CreateForecast from "./CreateForecast";
import CustomModal from "../../utils/CustomModal";
import { FaCheckDouble } from "react-icons/fa";
import { formatPercentage } from "../../utils/estimateFunction";

function formatDate(dateStr) {
  const options: any = { day: "2-digit", month: "short", year: "2-digit" };
  return new Date(dateStr).toLocaleDateString("en-GB", options);
}

interface Forecast {
  from: string;
  to: string;
  total: number;
  index: number;
  _id: string;
}

interface ItemData {
  costCode: string;
  costCodeName: string;
  totalBudget: number;
  percentage: number;
  totalBudgetUsed: number;
  budgetUsedPercentage: number;
  budgetBalance: number;
  totalForecast;
  totalActual;
  budgetBalancePercentage: number;
  forecasts: Forecast[];
  actuals: Forecast[];
  _id: string;
}

const ForecastAndTransfer = () => {
  const { id: project_id } = useParams();
  const [add, setAdd] = useState(false);

  const { data, isLoading, refetch } = useFetchBudgetForecastTransfersQuery({
    project_id,
  });

  const [updateBudgetForecast] = useUpdateBudgetForecastMutation();

  const [
    runFinal,
    { data: finalizedData, isSuccess: finalizedSuccess, error: finalError },
  ] = useFinalizeBudgetSpreadingMutation();

  // Utility function to create headers
  const createHeaders = (sections: any, key: string) => {
    return sections
      ?.flatMap((section: any) =>
        section.items.flatMap((item: ItemData) =>
          item[key]?.map((f: any) => ({
            from: f.from,
            to: f.to,
            index: f.index,
            costCode: item.costCode,
            forecastId: f._id,
            itemId: item._id,
            has_ended: f.has_ended,
          }))
        )
      )
      ?.reduce((unique: { from: string; to: string }[], entry) => {
        if (!unique.some((f) => f.from === entry.from && f.to === entry.to)) {
          unique.push(entry);
        }
        return unique;
      }, []);
  };

  // Create forecast, actual, and balance headers
  const forecastHeaders = createHeaders(data?.data?.sections, "forecasts");
  const actualHeaders = createHeaders(data?.data?.sections, "actuals");
  const balanceHeaders = createHeaders(data?.data?.sections, "balances");

  // Combine all headers
  const combinedHeaders: any[] = [];
  const maxLength = Math.max(
    forecastHeaders?.length || 0,
    actualHeaders?.length || 0,
    balanceHeaders?.length || 0
  );

  for (let i = 0; i < maxLength; i++) {
    if (i < forecastHeaders?.length) {
      combinedHeaders.push(forecastHeaders[i]); // Add forecast
    }
    if (i < actualHeaders?.length) {
      combinedHeaders.push(actualHeaders[i]); // Add actual
    }
    if (i < balanceHeaders?.length) {
      combinedHeaders.push(balanceHeaders[i]); // Add balance
    }
  }

  const calculateCombinedTotals = (items: any) => {
    const totals: any = {};

    items?.items?.forEach((item) => {
      item?.forecasts?.forEach((forecast: any, index: number) => {
        if (!totals[index]) {
          totals[index] = { forecast: 0, actual: 0, balance: 0 };
        }
        totals[index].forecast += forecast.total || 0; // Accumulate forecast
        // console.log(
        //   `Index: ${index}, Forecast: ${forecast.total}, Total Forecast: ${totals[index].forecast}`
        // );
      });

      item?.actuals?.forEach((actual: any, index: number) => {
        if (!totals[index]) {
          totals[index] = { forecast: 0, actual: 0, balance: 0 };
        }
        totals[index].actual += actual.total || 0; // Accumulate actual
        // console.log(
        //   `Index: ${index}, Actual: ${actual.total}, Total Actual: ${totals[index].actual}`
        // );
      });
    });

    // Compute balance (Forecast - Actual)
    Object.keys(totals).forEach((index) => {
      totals[index].balance = totals[index].forecast - totals[index].actual;
      // console.log(`Index: ${index}, Balance: ${totals[index].balance}`);
    });

    return totals;
  };

  const calculateCombinedTAmendedTotals = (items: any) => {
    const totals: any = {};

    items?.items?.forEach((item) => {
      item?.forecasts?.forEach((forecast: any, index: number) => {
        if (!totals[index]) {
          totals[index] = { forecast: 0, actual: 0, balance: 0 };
        }
        totals[index].forecast += forecast.amendedTotal || 0; // Accumulate forecast
        // console.log(
        //   `Index: ${index}, Forecast: ${forecast.total}, Total Forecast: ${totals[index].forecast}`
        // );
      });

      item?.actuals?.forEach((actual: any, index: number) => {
        if (!totals[index]) {
          totals[index] = { forecast: 0, actual: 0, balance: 0 };
        }
        totals[index].actual += actual.amendedTotal || 0; // Accumulate actual
        // console.log(
        //   `Index: ${index}, Actual: ${actual.total}, Total Actual: ${totals[index].actual}`
        // );
      });
    });

    // Compute balance (Forecast - Actual)
    Object.keys(totals).forEach((index) => {
      totals[index].balance = totals[index].forecast - totals[index].actual;
      // console.log(`Index: ${index}, Balance: ${totals[index].balance}`);
    });

    return totals;
  };

  // complete forecasts
  const handleCompleteSpreading = async () => {
    const result = await Swal.fire({
      title: "Finalize Transfers?",
      text: "Are you sure you want to finalize the transfers for this budget? This action cannot be undone.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, Finalize",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await runFinal({
        project_id,
      });
    }
  };

  useEffect(() => {
    if (finalizedSuccess) {
      const message = `${finalizedData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
          window.location.reload();
        }
      });
    }
    if (finalError) {
      if ("data" in finalError) {
        const errorData = finalError as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [finalizedSuccess, finalError]);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={CreateForecast}
          refetch={refetch}
        />
      )}
      <div className="bg-white p-4">
        <h1 className="text-lg font-bold text-black">Forecast Transfer</h1>
        <div className="flex gap-3 justify-end mb-3">
          <button
            className={`${styles.primary_button} bg-green-700 hover:bg-green-900`}
            onClick={handleCompleteSpreading}
          >
            <FaCheckDouble size={15} />
            <span className="ml-2 max-md:hidden font-medium">Finalize</span>
          </button>
        </div>
        <div className="table-wrapper max-h-[65vh] overflow-auto bg-white rounded-sm shadow-sm">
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
                  className={`${styles.wide_tb_th} border`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#fff",
                  }}
                >
                  Cost Code
                </th>
                <th
                  className={`${styles.wide_tb_th} border text-right`}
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
                  className={`${styles.th} border text-center`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#fff",
                  }}
                >
                  %
                </th>
                <th className={`${styles.th} border text-center hidden`}>
                  <span className="flex flex-col items-center">
                    Total
                    <span>Budget Used ($)</span>
                  </span>
                </th>
                <th className={`${styles.th} border text-center hidden`}>%</th>
                <th className={`${styles.th} border text-center hidden`}>
                  <span className="flex flex-col items-center">
                    Budget
                    <span>Balance ($)</span>
                  </span>
                </th>
                <th className={`${styles.th} border  text-center hidden`}>%</th>
                {combinedHeaders?.map((header, i) => {
                  const groupIndex = Math.floor(i / 3) + 1; // Determine the group number (1-based)
                  const typeIndex = i % 3; // Determine the type (0: Forecast, 1: Actual, 2: Balance)

                  // Determine the label for each header type
                  const headerLabel =
                    typeIndex === 0
                      ? "Forecast"
                      : typeIndex === 1
                      ? "Actual"
                      : "Balance";

                  // Determine the background and text color for each header type
                  const bgClass =
                    typeIndex === 0
                      ? "bg-red-100 text-black" // Forecast
                      : typeIndex === 1
                      ? "bg-amber-100 text-black" // Actual
                      : "bg-green-100 text-black"; // Balance

                  return (
                    <th
                      key={i}
                      className={`${styles.wide_tb_th} border text-right ${bgClass}`}
                      hidden={
                        (headerLabel == "Actual" && !header.has_ended) ||
                        (headerLabel == "Balance" && !header.has_ended)
                      }
                    >
                      <span className="flex flex-col items-center">
                        <span>{headerLabel} ($)</span>
                        {/* Display ordinal number and label */}
                        {/* {`${groupIndex}${
                          groupIndex === 1
                            ? "st"
                            : groupIndex === 2
                            ? "nd"
                            : groupIndex === 3
                            ? "rd"
                            : "th"
                        } `} */}
                        {`${formatDate(header.from)} - ${formatDate(
                          header.to
                        )}`}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="text-xs">
              {data?.data?.sections[0]?.items?.map(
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
                      {formatNumber(item?.totalBudget) || "0.00"}
                    </td>
                    <td
                      className={`${styles.td} border text-center`}
                      style={{
                        position: "sticky",
                        left: 360,
                        zIndex: 10,
                        background: i % 2 == 0 ? "#fff" : "#f9fafb",
                        textAlign: "center",
                      }}
                    >
                      {formatPercentage(item?.percentage)}
                    </td>
                    <td className={`${styles.td} border text-right hidden`}>
                      {formatNumber(item?.totalBudgetUsed) || "0.00"}
                    </td>
                    <td className={`${styles.td} border text-center hidden`}>
                      {Math.round(item?.budgetUsedPercentage) + "%" || "0.00"}
                    </td>
                    <td className={`${styles.td} border text-right hidden`}>
                      {formatNumber(item?.budgetBalance) || "0.00"}
                    </td>
                    <td className={`${styles.td} border text-center hidden`}>
                      {Math.round(item?.budgetBalancePercentage) + "%" ||
                        "0.00"}
                    </td>
                    <CombinedRow
                      combinedHeaders={combinedHeaders}
                      item={item}
                      onSave={updateBudgetForecast}
                      refetch={refetch}
                    />
                  </tr>
                )
              )}
            </tbody>

            {/* the first section sub total tbody */}
            <tbody className="text-xs">
              <tr className="border-2 border-y-[#d1d5db] bg-amber-50 font-medium">
                <td
                  className={`${styles.td} border text-bold text-base`}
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
                  className={`${styles.td} text-right border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#fffbeb",
                  }}
                ></td>
                <td
                  className={`${styles.td} text-right border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 240,
                    zIndex: 10,
                    background: "#fffbeb",
                  }}
                >
                  {formatNumber(data?.data?.sections[0]?.subtotal) || "0.00"}
                </td>
                <td
                  className={`${styles.td} text-right border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#fffbeb",
                    textAlign: "center",
                  }}
                >
                  {data?.data?.sections[0]?.subtotalPercentage &&
                    formatPercentage(
                      data?.data?.sections[0]?.subtotalPercentage
                    )}
                </td>
                <td
                  className={`${styles.td} text-right border text-bold text-base hidden`}
                >
                  {formatNumber(data?.data?.sections[0]?.budgetUsed) || "0.00"}
                </td>

                <td
                  className={`${styles.td} text-center border text-bold text-base hidden`}
                >
                  {Math.round(data?.data?.sections[0]?.budgetUsedPercentage) +
                    "%"}
                </td>

                <td
                  className={`${styles.td} text-right border text-bold text-base hidden`}
                >
                  {formatNumber(data?.data?.sections[0]?.budgetBalance) ||
                    "0.00"}
                </td>

                <td
                  className={`${styles.td} text-center border text-bold text-base hidden`}
                >
                  {Math.round(
                    data?.data?.sections[0]?.budgetBalancePercentage
                  ) + "%"}
                </td>
                {combinedHeaders?.map((header, index) => {
                  // Get combined totals for section 1 (or adjust based on the correct section)
                  const combinedTotals = calculateCombinedTotals(
                    data?.data?.sections[0]
                  );

                  // Determine column type (Forecast, Actual, or Balance)
                  const columnType = index % 3; // Cycle through 0 (Forecast), 1 (Actual), 2 (Balance)

                  // Get the corresponding total based on column type
                  let cellValue = 0;
                  if (columnType === 0) {
                    // Forecast column
                    cellValue =
                      combinedTotals[Math.floor(index / 3)]?.forecast || 0;
                  } else if (columnType === 1) {
                    // Actual column
                    cellValue =
                      combinedTotals[Math.floor(index / 3)]?.actual || 0;
                  } else {
                    // Balance column
                    cellValue =
                      combinedTotals[Math.floor(index / 3)]?.balance || 0;
                  }

                  // Set the background color based on column type
                  const cellClass =
                    columnType === 0
                      ? "bg-red-700 text-white" // Forecast
                      : columnType === 1
                      ? "bg-amber-200 text-black" // Actual
                      : "bg-green-700 text-white"; // Balance

                  return (
                    <td
                      key={index}
                      className={`${styles.td} text-right border text-bold text-base`}
                      hidden={
                        (columnType == 1 && !header?.has_ended) ||
                        (columnType != 0 && !header?.has_ended)
                      }
                    >
                      {formatNumber(cellValue) || "0.00"}
                    </td>
                  );
                })}
              </tr>
            </tbody>

            <tbody className="text-xs">
              {data?.data?.sections[1]?.items?.map(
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
                      {formatNumber(item?.totalBudget) || "0.00"}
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
                      {formatPercentage(item?.percentage)}
                    </td>
                    <td className="p-2 border text-right hidden">
                      {formatNumber(item?.totalBudgetUsed) || "0.00"}
                    </td>
                    <td className="p-2 border text-center hidden">
                      {Math.round(item?.budgetUsedPercentage) + "%" || "0.00"}
                    </td>
                    <td className="p-2 border text-right hidden">
                      {formatNumber(item?.budgetBalance) || "0.00"}
                    </td>
                    <td className="p-2 border text-center hidden">
                      {Math.round(item?.budgetBalancePercentage) + "%" ||
                        "0.00"}
                    </td>
                    {/* Render combine totals */}
                    <CombinedRow
                      combinedHeaders={combinedHeaders}
                      item={item}
                      onSave={updateBudgetForecast}
                      refetch={refetch}
                    />
                  </tr>
                )
              )}
            </tbody>

            {/* the second section sub total tbody */}
            <tbody className="text-xs">
              <tr className="border-2 border-y-[#d1d5db] bg-amber-50 font-medium">
                <td
                  className={`${styles.td} border text-bold text-base`}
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
                  className={`${styles.td} text-right border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#fffbeb",
                  }}
                ></td>
                <td
                  className={`${styles.td} text-right border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 240,
                    zIndex: 10,
                    background: "#fffbeb",
                  }}
                >
                  {formatNumber(data?.data?.sections[1]?.subtotal) || "0.00"}
                </td>
                <td
                  className={`${styles.td} text-right border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#fffbeb",
                    textAlign: "center",
                  }}
                >
                  {data?.data?.sections[1]?.subtotalPercentage &&
                    formatPercentage(
                      data?.data?.sections[1]?.subtotalPercentage
                    )}
                </td>

                <td
                  className={`${styles.td} text-right border text-bold text-base hidden`}
                >
                  {formatNumber(data?.data?.sections[1]?.budgetUsed) || "0.00"}
                </td>

                <td
                  className={`${styles.td} text-center border text-bold text-base hidden`}
                >
                  {Math.round(
                    data?.data?.sections[1]?.totals?.budgetUsedPercentage
                  ) + "%"}
                </td>

                <td
                  className={`${styles.td} text-right border text-bold text-base hidden`}
                >
                  {formatNumber(
                    data?.data?.sections[1]?.totals?.budgetBalance
                  ) || "0.00"}
                </td>
                <td
                  className={`${styles.td} text-center border text-bold text-base hidden`}
                >
                  {(data?.data?.sections[1]?.totals?.budgetBalancePercentage &&
                    Math.round(
                      data?.data?.sections[1]?.totals?.budgetBalancePercentage
                    ) + "%") ||
                    "-"}
                </td>
                {combinedHeaders?.map((header, index) => {
                  // Get combined totals for section 1 (or adjust based on the correct section)
                  const combinedTotals = calculateCombinedTotals(
                    data?.data?.sections[1]
                  );

                  // Determine column type (Forecast, Actual, or Balance)
                  const columnType = index % 3; // Cycle through 0 (Forecast), 1 (Actual), 2 (Balance)

                  // Get the corresponding total based on column type
                  let cellValue = 0;
                  if (columnType === 0) {
                    // Forecast column
                    cellValue =
                      combinedTotals[Math.floor(index / 3)]?.forecast || 0;
                  } else if (columnType === 1) {
                    // Actual column
                    cellValue =
                      combinedTotals[Math.floor(index / 3)]?.actual || 0;
                  } else {
                    // Balance column
                    cellValue =
                      combinedTotals[Math.floor(index / 3)]?.balance || 0;
                  }

                  // Set the background color based on column type
                  const cellClass =
                    columnType === 0
                      ? "bg-red-700 text-white" // Forecast
                      : columnType === 1
                      ? "bg-amber-200 text-black" // Actual
                      : "bg-green-700 text-white"; // Balance

                  return (
                    <td
                      key={index}
                      className={`${styles.td}  text-right border text-bold text-base`}
                      hidden={
                        (columnType == 1 && !header?.has_ended) ||
                        (columnType != 0 && !header?.has_ended)
                      }
                    >
                      {formatNumber(cellValue) || "0.00"}
                    </td>
                  );
                })}
              </tr>
            </tbody>

            {/* Tender price total row */}
            <tbody className="text-xs">
              <tr className="border-4 border-y-[#d1d5db] bg-green-50 font-extrabold">
                <th
                  className={`${styles.td} border text-base`}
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
                  className={`${styles.td} border text-base`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#f0fdf4",
                  }}
                ></td>
                <td
                  className={`${styles.td} border text-right text-base`}
                  style={{
                    position: "sticky",
                    left: 240,
                    zIndex: 10,
                    background: "#f0fdf4",
                  }}
                >
                  {formatNumber(data?.data?.totals?.totalBudget)}
                </td>
                <td
                  className={`${styles.td} text-center border text-base`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#f0fdf4",
                    textAlign: "center",
                  }}
                >
                  {(data?.data?.totals?.totalPercentage &&
                    Math.round(data?.data?.totals?.totalPercentage) + "%") ||
                    ""}
                </td>

                {/* Render Tender Price Grand Totals */}
                {combinedHeaders?.map((header, index) => {
                  // Determine column type (Forecast, Actual, or Balance)
                  const columnType = index % 3; // Cycle through 0 (Forecast), 1 (Actual), 2 (Balance)

                  // Initialize grand total values
                  let forecastGrandTotal = 0;
                  let actualGrandTotal = 0;
                  let balanceGrandTotal = 0;

                  // Combine totals for both sections
                  [data?.data?.sections[0], data?.data?.sections[1]].forEach(
                    (section) => {
                      const combinedTotals = calculateCombinedTotals(section);

                      // Accumulate totals based on column type
                      if (columnType === 0) {
                        // Forecast column
                        forecastGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.forecast || 0;
                      } else if (columnType === 1) {
                        // Actual column
                        actualGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.actual || 0;
                      } else {
                        // Balance column
                        balanceGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.balance || 0;
                      }
                    }
                  );

                  // Choose the correct value to display based on the column type
                  const cellValue =
                    columnType === 0
                      ? forecastGrandTotal
                      : columnType === 1
                      ? actualGrandTotal
                      : balanceGrandTotal;

                  // Set the background color based on column type
                  const cellClass =
                    columnType === 0
                      ? "bg-red-700 text-white" // Forecast
                      : columnType === 1
                      ? "bg-amber-200 text-black" // Actual
                      : "bg-green-700 text-white"; // Balance

                  return (
                    <td
                      key={index}
                      className={`${styles.td}  text-right border text-bold text-base`}
                      hidden={
                        (columnType == 1 && !header?.has_ended) ||
                        (columnType != 0 && !header?.has_ended)
                      }
                    >
                      {formatNumber(cellValue) || "0.00"}
                    </td>
                  );
                })}
              </tr>
            </tbody>

            {/* Baseline total row */}
            <tbody className="">
              <tr className="border-4 border-y-[#d1d5db] bg-amber-100 font-bold">
                <th
                  className={`${styles.td} border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 0,
                    zIndex: 10,
                    background: "#fef3c7",
                  }}
                >
                  Baseline Total
                </th>
                <td
                  className={`${styles.td} border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#fef3c7",
                  }}
                ></td>
                <td
                  className={`${styles.td} border text-bold text-right text-base`}
                  style={{
                    position: "sticky",
                    left: 240,
                    zIndex: 10,
                    background: "#fef3c7",
                  }}
                >
                  {formatNumber(data?.data?.totals?.totalBudget)}
                </td>
                <td
                  className={`${styles.td} text-center border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#fef3c7",
                    textAlign: "center",
                  }}
                >
                  {(data?.data?.totals?.totalPercentage &&
                    Math.round(data?.data?.totals?.totalPercentage) + "%") ||
                    "-"}
                </td>

                {/* Render Tender Price */}
                {combinedHeaders?.map((header, index) => {
                  // Determine column type (Forecast, Actual, or Balance)
                  const columnType = index % 3; // Cycle through 0 (Forecast), 1 (Actual), 2 (Balance)

                  // Initialize grand total values
                  let forecastGrandTotal = 0;
                  let actualGrandTotal = 0;
                  let balanceGrandTotal = 0;

                  // Combine totals for both sections
                  [data?.data?.sections[0], data?.data?.sections[1]].forEach(
                    (section) => {
                      const combinedTotals = calculateCombinedTotals(section);

                      // Accumulate totals based on column type
                      if (columnType === 0) {
                        // Forecast column
                        forecastGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.forecast || 0;
                      } else if (columnType === 1) {
                        // Actual column
                        actualGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.actual || 0;
                      } else {
                        // Balance column
                        balanceGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.balance || 0;
                      }
                    }
                  );

                  // Choose the correct value to display based on the column type
                  const cellValue =
                    columnType === 0
                      ? forecastGrandTotal
                      : columnType === 1
                      ? actualGrandTotal
                      : balanceGrandTotal;

                  // Set the background color based on column type
                  const cellClass =
                    columnType === 0
                      ? "bg-red-700 text-white" // Forecast
                      : columnType === 1
                      ? "bg-amber-200 text-black" // Actual
                      : "bg-green-700 text-white"; // Balance

                  return (
                    <td
                      key={index}
                      className={`${styles.td}  text-right border text-bold text-base`}
                      hidden={
                        (columnType == 1 && !header?.has_ended) ||
                        (columnType != 0 && !header?.has_ended)
                      }
                    >
                      {formatNumber(cellValue) || "0.00"}
                    </td>
                  );
                })}
              </tr>
            </tbody>

            <br />

            {/* Amended line total row */}
            <tbody className="">
              <tr className="border-4 border-y-[#d1d5db] bg-amber-50 font-bold">
                <th
                  className={`${styles.td} border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 0,
                    zIndex: 10,
                    background: "#fffbeb",
                  }}
                >
                  Amended Line Total
                </th>
                <td
                  className={`${styles.td} border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#fffbeb",
                  }}
                ></td>
                <td
                  className={`${styles.td} border text-bold text-right text-base`}
                  style={{
                    position: "sticky",
                    left: 240,
                    zIndex: 10,
                    background: "#fffbeb",
                  }}
                >
                  {formatNumber(data?.data?.totals?.totalBudget)}
                </td>
                <td
                  className={`${styles.td} text-center border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#fffbeb",
                    textAlign: "center",
                  }}
                >
                  {(data?.data?.totals?.totalPercentage &&
                    Math.round(data?.data?.totals?.totalPercentage) + "%") ||
                    "-"}
                </td>

                {combinedHeaders?.map((header, index) => {
                  // Determine column type (Forecast, Actual, or Balance)
                  const columnType = index % 3; // Cycle through 0 (Forecast), 1 (Actual), 2 (Balance)

                  // Initialize grand total values
                  let forecastGrandTotal = 0;
                  let actualGrandTotal = 0;
                  let balanceGrandTotal = 0;

                  // Combine totals for both sections
                  [data?.data?.sections[0], data?.data?.sections[1]].forEach(
                    (section) => {
                      const combinedTotals =
                        calculateCombinedTAmendedTotals(section);

                      // Accumulate totals based on column type
                      if (columnType === 0) {
                        // Forecast column
                        forecastGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.forecast || 0;
                      } else if (columnType === 1) {
                        // Actual column
                        actualGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.actual || 0;
                      } else {
                        // Balance column
                        balanceGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.balance || 0;
                      }
                    }
                  );

                  // Choose the correct value to display based on the column type
                  const cellValue =
                    columnType === 0
                      ? forecastGrandTotal
                      : columnType === 1
                      ? actualGrandTotal
                      : balanceGrandTotal;

                  // Set the background color based on column type
                  const cellClass =
                    columnType === 0
                      ? "bg-red-700 text-white" // Forecast
                      : columnType === 1
                      ? "bg-amber-200 text-black" // Actual
                      : "bg-green-700 text-white"; // Balance

                  return (
                    <td
                      key={index}
                      className={`${styles.td}  text-right border text-bold text-base`}
                      hidden={
                        (columnType == 1 && !header?.has_ended) ||
                        (columnType != 0 && !header?.has_ended)
                      }
                    >
                      {formatNumber(cellValue) || "0.00"}
                    </td>
                  );
                })}
              </tr>
            </tbody>

            {/* Actual line total row */}
            <tbody className="">
              <tr className="border-4 border-y-[#d1d5db] bg-amber-100 font-bold">
                <th
                  className={`${styles.td} border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 0,
                    zIndex: 10,
                    background: "#fef3c7",
                  }}
                >
                  Actual Line Total
                </th>
                <td
                  className={`${styles.td} border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#fef3c7",
                  }}
                ></td>
                <td
                  className={`${styles.td} border text-bold text-right text-base`}
                  style={{
                    position: "sticky",
                    left: 240,
                    zIndex: 10,
                    background: "#fef3c7",
                  }}
                >
                  {formatNumber(data?.data?.totals?.totalBudget)}
                </td>
                <td
                  className={`${styles.td} text-center border text-bold text-base`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#fef3c7",
                    textAlign: "center",
                  }}
                >
                  {(data?.data?.totals?.totalPercentage &&
                    Math.round(data?.data?.totals?.totalPercentage) + "%") ||
                    "-"}
                </td>
                {combinedHeaders?.map((header, index) => {
                  // Determine column type (Forecast, Actual, or Balance)
                  const columnType = index % 3; // Cycle through 0 (Forecast), 1 (Actual), 2 (Balance)

                  // Initialize grand total values
                  let forecastGrandTotal = 0;
                  let actualGrandTotal = 0;
                  let balanceGrandTotal = 0;

                  // Combine totals for both sections
                  [data?.data?.sections[0], data?.data?.sections[1]].forEach(
                    (section) => {
                      const combinedTotals = calculateCombinedTotals(section);

                      // Accumulate totals based on column type
                      if (columnType === 0) {
                        // Forecast column
                        forecastGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.forecast || 0;
                      } else if (columnType === 1) {
                        // Actual column
                        actualGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.actual || 0;
                      } else {
                        // Balance column
                        balanceGrandTotal +=
                          combinedTotals[Math.floor(index / 3)]?.balance || 0;
                      }
                    }
                  );

                  // Choose the correct value to display based on the column type
                  const cellValue =
                    columnType === 0
                      ? forecastGrandTotal
                      : columnType === 1
                      ? actualGrandTotal
                      : balanceGrandTotal;

                  // Set the background color based on column type
                  const cellClass =
                    columnType === 0
                      ? "bg-red-700 text-white" // Forecast
                      : columnType === 1
                      ? "bg-amber-200 text-black" // Actual
                      : "bg-green-700 text-white"; // Balance

                  return (
                    <td
                      key={index}
                      className={`${styles.td}  text-right border text-bold text-base`}
                      hidden={
                        (columnType == 1 && !header?.has_ended) ||
                        (columnType != 0 && !header?.has_ended)
                      }
                    >
                      {formatNumber(cellValue) || "0.00"}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

const CombinedRow = ({ combinedHeaders, item, onSave, refetch }) => {
  const { id: project_id } = useParams();
  const [spreadBudget, { data, isLoading, isSuccess, error }] =
    useSpreadBudgetBalanceMutation();

  const [editMode, setEditMode] = useState(null);
  const [editedValue, setEditedValue] = useState({});

  const handleEditClick = (index, total) => {
    setEditMode(index);
    setEditedValue({ ...editedValue, [index]: total });
  };

  const handleInputChange = (index, value) => {
    setEditedValue({ ...editedValue, [index]: value });
  };

  // const handleSave = (matchingItem, index, type) => {
  //   setEditMode(null);
  //   const reqBody = {
  //     project_id,
  //     [type]: [
  //       {
  //         itemId: matchingItem.itemId,
  //         costCode: matchingItem.costCode,
  //         forecastId: matchingItem._id,
  //         total: editedValue[index],
  //         amountToSpread: editedValue[index]
  //       },
  //     ],
  //   };
  //   updateBudgetForecast(reqBody);
  // };

  const handleSave = (matchingItem, index, type) => {
    setEditMode(null);
    const reqBody = {
      project_id,
      itemId: matchingItem.itemId,
      forecastId: matchingItem._id,
      forecastIndex: matchingItem.index,
      amountToSpread: editedValue[index],
    };
    spreadBudget(reqBody);
  };

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Completed";
      toast.success(message, { duration: 3000 });
      refetch();
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  return (
    <>
      {combinedHeaders?.map((header, index) => {
        // Determine whether the current column is forecast, actual, or balance
        const isForecast = index % 3 === 0; // 1st, 4th, 7th, etc.
        const isActual = index % 3 === 1; // 2nd, 5th, 8th, etc.
        const isBalance = index % 3 === 2; // 3rd, 6th, 9th, etc.

        // Find the matching forecast, actual, or balance
        const matchingItem = isForecast
          ? item.forecasts.find(
              (f) => f.from === header.from && f.to === header.to
            )
          : isActual
          ? item.actuals.find(
              (f) => f.from === header.from && f.to === header.to
            )
          : item.balances.find(
              (f) => f.from === header.from && f.to === header.to
            );

        // Enrich the matching item with additional metadata
        const enrichedItem = matchingItem
          ? {
              ...matchingItem,
              itemId: item._id,
              costCode: item.costCode,
            }
          : null;

        const isEditing = editMode === index;

        console.log("enrichedItem", enrichedItem);

        return (
          <td
            key={index}
            className="p-2 border text-right"
            hidden={
              (isActual && !enrichedItem?.has_ended) ||
              (isBalance && !enrichedItem?.has_ended)
            }
            // hidden={new Date(enrichedItem?.to) < new Date()}
          >
            <button
              className="flex justify-end w-full cursor-pointer disabled:pointer-events-none disabled:cursor-none"
              onDoubleClick={() =>
                handleEditClick(index, enrichedItem?.amountToSpread || "")
              }
              disabled={
                isActual || isBalance || (isForecast && enrichedItem?.has_ended)
              }
            >
              {isEditing ? (
                <Input
                  type="number"
                  value={editedValue[index] || ""}
                  placeholder={`Ex: 943`}
                  autoFocus
                  onChange={(e) => handleInputChange(index, e.target.value)}
                  min={0}
                  onBlur={() =>
                    enrichedItem &&
                    handleSave(
                      enrichedItem,
                      index,
                      isForecast
                        ? "forecasts"
                        : isActual
                        ? "actuals"
                        : "balances"
                    )
                  }
                  className="w-full p-1 border"
                />
              ) : (
                <>
                  {enrichedItem?.has_ended && (isBalance || isActual)
                    ? formatNumber(enrichedItem?.total || "0")
                    : enrichedItem?.has_ended &&
                      isForecast &&
                      enrichedItem?.amendedTotal <= enrichedItem?.total
                    ? formatNumber(enrichedItem?.total || "0")
                    : enrichedItem?.has_ended &&
                      isForecast &&
                      enrichedItem?.amendedTotal > enrichedItem?.total
                    ? formatNumber(enrichedItem?.amendedTotal || "0")
                    : formatNumber(enrichedItem?.amountToSpread || "0")}
                  {/* {enrichedItem?.has_ended
                    ? formatNumber(enrichedItem?.total || "0")
                    : formatNumber(enrichedItem?.amountToSpread || "0")} */}

                  {/* Uncomment to enable edit functionality */}
                  {/* <button
                  hidden={index == 0 || isActual || isBalance}
                  disabled={isLoading}
                  className={`ml-2 ${
                    isLoading
                      ? "text-gray-500"
                      : "text-blue-500 hover:underline"
                  }`}
                  onClick={() =>
                    handleEditClick(index, enrichedItem?.total || "")
                  }
                >
                  {isLoading ? "Saving..." : "Edit"}
                </button> */}
                </>
              )}
            </button>
          </td>
        );
      })}
    </>
  );
};

export default ForecastAndTransfer;
