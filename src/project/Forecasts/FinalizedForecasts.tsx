import { useParams } from "react-router-dom";
import {
  useCloseBudgetForecastMutation,
  useDeleteBudgetForecastMutation,
  useFetchFinalizedBudgetForecastQuery,
  useUpdateBudgetForecastMutation,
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
import { calculateTotal, formatPercentage } from "../../utils/estimateFunction";

function formatDate(dateStr) {
  const options: any = { day: "2-digit", month: "short", year: "2-digit" };
  return new Date(dateStr).toLocaleDateString("en-GB", options);
}

interface Forecast {
  from: string;
  to: string;
  total: number;
  index: number;
  has_ended: boolean;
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
  totalForecast: number;
  totalActual: number;
  totalAmended: number;
  budgetBalancePercentage: number;
  forecasts: Forecast[];
  actuals: Forecast[];
  _id: string;
}

const FinalizedForecasts = () => {
  const { id: project_id } = useParams();
  const [add, setAdd] = useState(false);

  const { data, isLoading, refetch } = useFetchFinalizedBudgetForecastQuery({
    project_id,
  });

  const [updateBudgetForecast] = useUpdateBudgetForecastMutation();

  const [
    closeForecast,
    { data: closedForecast, isSuccess: closedSucess, error: closeError },
  ] = useCloseBudgetForecastMutation();

  const forecastHeaders = data?.data?.sections
    ?.flatMap((section: any) =>
      section.items.flatMap((item: ItemData) =>
        item.forecasts.map((f) => ({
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
    ?.reduce((unique: { from: string; to: string }[], forecast) => {
      if (
        !unique.some((f) => f.from === forecast.from && f.to === forecast.to)
      ) {
        unique.push(forecast);
      }
      return unique;
    }, []);

  const actualHeaders = data?.data?.sections
    ?.flatMap((section: any) =>
      section.items.flatMap((item: ItemData) =>
        item.actuals.map((f) => ({
          from: f.from,
          to: f.to,
          costCode: item.costCode,
          forecastId: f._id,
          itemId: item._id,
          has_ended: f.has_ended,
        }))
      )
    )
    ?.reduce((unique: { from: string; to: string }[], actual) => {
      if (!unique.some((f) => f.from === actual.from && f.to === actual.to)) {
        unique.push(actual);
      }
      return unique;
    }, []);

  const calculateForecastTotals = (items: any) => {
    const totals: any = {};
    items?.items?.forEach((item) => {
      item?.forecasts?.forEach((forecast: any, index: number) => {
        if (!totals[index]) {
          totals[index] = 0;
        }
        totals[index] += forecast.total || 0;
      });
    });

    return totals;
  };

  const calculateAmendedForecastTotals = (items: any) => {
    const totals: any = {};
    items?.items?.forEach((item) => {
      item?.forecasts?.forEach((forecast: any, index: number) => {
        if (!totals[index]) {
          totals[index] = 0;
        }
        totals[index] += forecast.amendedTotal || 0;
      });
    });

    return totals;
  };

  const calculateActualTotals = (items: any) => {
    const totals: any = {};

    items?.items?.forEach((item) => {
      item?.actuals?.forEach((actual: any, index: number) => {
        if (!totals[index]) {
          totals[index] = 0;
        }
        totals[index] += actual.total || 0;
      });
    });

    return totals;
  };

  //close forecast
  const handleCloseMilestone = async (forecast: any) => {
    const result = await Swal.fire({
      title: "Close Milestone",
      text: "Are you sure you want to close this milestone? This action cannot be undone.",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#0000ee",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Confirm",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await closeForecast({
        project_forecast_id: data?.data?._id,
        forecast_index: forecast?.index,
      });
    }
  };

  useEffect(() => {
    if (closedSucess) {
      const message = `${closedForecast?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
          // window.location.reload();
        }
      });
    }
    if (closeError) {
      if ("data" in closeError) {
        const errorData = closeError as any;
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
  }, [closedSucess, closeError]);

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
      <div className="bg-white p-2 mb-3">
        <h1 className="text-base font-bold text-black mb-3">
          Forecast & Actual
        </h1>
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
                  className={`${styles.wide_tb_th} border`}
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
                <th
                  className={`${styles.wide_tb_th} border text-center hidden`}
                >
                  Total Budget Used ($)
                </th>
                <th className={`${styles.th} border text-center hidden`}>%</th>
                <th
                  className={`${styles.wide_tb_th} border text-center hidden`}
                >
                  Budget Balance ($)
                </th>
                <th className={`${styles.th} border  text-center hidden`}>%</th>
                {/* Add actual headers */}
                {actualHeaders?.map((actual, i) => (
                  <th
                    key={i}
                    className={`${styles.wide_tb_th} border text-right bg-amber-200`}
                  >
                    <span className="flex flex-col items-center">
                      <span className={`${actual.has_ended && "line-through"}`}>
                        Actual ($)
                      </span>
                      {`${formatDate(actual.from)} - ${formatDate(actual.to)}`}
                    </span>
                  </th>
                ))}
                {/* Add forecast headers */}
                {forecastHeaders?.map((forecast, i) => (
                  <th
                    key={i}
                    className={`${styles.wide_tb_th} border text-right text-white bg-red-700 !cursor-pointer`}
                    title="Click on this to end the forecast"
                    onClick={() => handleCloseMilestone(forecast)}
                  >
                    <span className="flex flex-col items-center">
                      <span
                        className={`${forecast.has_ended && "line-through"}`}
                      >
                        Forecast ($)
                      </span>
                      {`${formatDate(forecast.from)} - ${formatDate(
                        forecast.to
                      )}`}
                    </span>
                  </th>
                ))}

                <th
                  className={`${styles.wide_tb_th} border text-center font-extrabold bg-white text-black`}
                >
                  <span className="flex flex-col items-center">
                    Total
                    <span>Actual ($)</span>
                  </span>
                </th>
                <th
                  className={`${styles.wide_tb_th} border text-center font-extrabold bg-white text-black`}
                >
                  <span className="flex flex-col items-center">
                    Total
                    <span>Forecast ($)</span>
                  </span>
                </th>
              </tr>
            </thead>

            <tbody>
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
                      {formatPercentage(item?.percentage)}
                    </td>
                    <td className="p-2 border text-right hidden">
                      {formatPercentage(item?.totalBudgetUsed)}
                    </td>
                    <td className="p-2 border text-center hidden">
                      {formatPercentage(item?.budgetUsedPercentage)}
                    </td>
                    <td className="p-2 border text-right hidden">
                      {formatNumber(item?.budgetBalance) || "-"}
                    </td>
                    <td className="p-2 border text-center hidden">
                      {Math.round(item?.budgetBalancePercentage) + "%" || "-"}
                    </td>
                    {/* Render actual totals */}
                    <ActualRow
                      actualHeaders={actualHeaders}
                      item={item}
                      onSave={updateBudgetForecast}
                      refetch={refetch}
                    />
                    {/* Render forecast totals */}
                    <ForecastRow
                      forecastHeaders={forecastHeaders}
                      item={item}
                      onSave={updateBudgetForecast}
                      refetch={refetch}
                    />
                    <td className="p-2 border text-right">
                      {formatNumber(item?.totalActual) || "0.00"}
                    </td>
                    <td className="p-2 border text-right">
                      <p className="flex flex-col justify-end">
                        <span>
                          {formatNumber(item?.totalAmended) || "0.00"}
                        </span>
                        <span className="text-[8px] font-bold text-green-700">
                          {formatNumber(item?.totalForecast) || "0.00"}
                        </span>
                      </p>
                    </td>
                  </tr>
                )
              )}
            </tbody>

            {/* the first section sub total tbody */}
            <tbody>
              <tr className="border-2 border-y-gray-600 font-extrabold">
                <td
                  className={`${styles.td} border text-base`}
                  style={{
                    position: "sticky",
                    left: 0,
                    zIndex: 10,
                    background: "#fff",
                  }}
                >
                  Sub Total
                </td>
                <td
                  className={`${styles.td} text-right border`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#fff",
                  }}
                ></td>
                <td
                  className={`${styles.td} text-right border`}
                  style={{
                    position: "sticky",
                    left: 240,
                    zIndex: 10,
                    background: "#fff",
                  }}
                >
                  {formatNumber(data?.data?.sections[0]?.subtotal) || "-"}
                </td>
                <td
                  className={`${styles.td} text-right border`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#fff",
                    textAlign: "center",
                  }}
                >
                  {formatPercentage(
                    data?.data?.sections[0]?.subtotalPercentage
                  )}
                </td>
                <td className={`${styles.td} text-right border hidden`}>
                  {formatNumber(data?.data?.sections[0]?.budgetUsed) || "0.00"}
                </td>

                <td className={`${styles.td} text-center border hidden`}>
                  {Math.round(data?.data?.sections[0]?.budgetUsedPercentage) +
                    "%"}
                </td>

                <td className={`${styles.td} text-right border hidden`}>
                  {formatNumber(data?.data?.sections[0]?.budgetBalance) ||
                    "0.00"}
                </td>

                <td className={`${styles.td} text-center border hidden`}>
                  {Math.round(
                    data?.data?.sections[0]?.budgetBalancePercentage
                  ) + "%"}
                </td>
                {/* Render unique actual headers */}
                {actualHeaders?.map((_, index) => (
                  <td key={index} className={`${styles.td} text-right border`}>
                    {formatNumber(
                      calculateActualTotals(data?.data?.sections[0])[index]
                    ) || "0.00"}
                  </td>
                ))}
                {/* Render unique forecast headers */}
                {forecastHeaders?.map((_, index) => (
                  <td key={index} className={`${styles.td} text-right border`}>
                    <p className="flex flex-col justify-end">
                      <span>
                        {formatNumber(
                          calculateAmendedForecastTotals(
                            data?.data?.sections[0]
                          )[index]
                        ) || "0.00"}
                      </span>
                      <span className="text-[8px] text-green-700">
                        {formatNumber(
                          calculateForecastTotals(data?.data?.sections[0])[
                            index
                          ]
                        ) || "0.00"}
                      </span>
                    </p>
                  </td>
                ))}
                <td className={`${styles.td} text-right border`}>
                  {formatNumber(data?.data?.sections[0]?.subActualTotal) ||
                    "0.00"}
                </td>
                <td className={`${styles.td} text-right border`}>
                  <p className="flex flex-col justify-end">
                    <span>
                      {formatNumber(data?.data?.sections[0]?.subAmendedTotal) ||
                        "0.00"}
                    </span>
                    <span className="text-[8px] text-green-700">
                      {formatNumber(
                        data?.data?.sections[0]?.subForecastTotal
                      ) || "0.00"}
                    </span>
                  </p>
                </td>
              </tr>
            </tbody>

            <tbody>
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
                      {formatPercentage(item?.percentage)}
                    </td>
                    <td className="p-2 border text-right hidden">
                      {formatNumber(item?.totalBudgetUsed) || "-"}
                    </td>
                    <td className="p-2 border text-center hidden">
                      {Math.round(item?.budgetUsedPercentage) + "%" || "-"}
                    </td>
                    <td className="p-2 border text-right hidden">
                      {formatNumber(item?.budgetBalance) || "-"}
                    </td>
                    <td className="p-2 border text-center hidden">
                      {Math.round(item?.budgetBalancePercentage) + "%" || "-"}
                    </td>
                    {/* Render actual totals */}
                    <ActualRow
                      actualHeaders={actualHeaders}
                      item={item}
                      onSave={updateBudgetForecast}
                      refetch={refetch}
                    />
                    {/* Render forecast totals */}
                    <ForecastRow
                      forecastHeaders={forecastHeaders}
                      item={item}
                      onSave={updateBudgetForecast}
                      refetch={refetch}
                    />
                    <td className="p-2 border text-right">
                      {formatNumber(item?.totalActual) || "0.00"}
                    </td>
                    <td className="p-2 border text-right">
                      <p className="flex flex-col justify-end">
                        <span>
                          {formatNumber(item?.totalAmended) || "0.00"}
                        </span>
                        <span className="text-[8px] font-bold text-green-700">
                          {formatNumber(item?.totalForecast) || "0.00"}
                        </span>
                      </p>
                    </td>
                  </tr>
                )
              )}
            </tbody>

            {/* the second section sub total tbody */}
            <tbody>
              <tr className="border-2 border-y-gray-600 font-extrabold">
                <td
                  className={`${styles.td} border text-base`}
                  style={{
                    position: "sticky",
                    left: 0,
                    zIndex: 10,
                    background: "#fff",
                  }}
                >
                  Sub Total
                </td>
                <td
                  className={`${styles.td} text-right border`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#fff",
                  }}
                ></td>
                <td
                  className={`${styles.td} text-right border`}
                  style={{
                    position: "sticky",
                    left: 240,
                    zIndex: 10,
                    background: "#fff",
                  }}
                >
                  {formatNumber(data?.data?.sections[1]?.subtotal) || "-"}
                </td>
                <td
                  className={`${styles.td} text-right border`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#fff",
                    textAlign: "center",
                  }}
                >
                  {formatPercentage(
                    data?.data?.sections[1]?.subtotalPercentage
                  )}
                </td>

                <td className={`${styles.td} text-right border hidden`}>
                  {formatNumber(data?.data?.sections[1]?.budgetUsed) || "-"}
                </td>

                <td className={`${styles.td} text-center border hidden`}>
                  {Math.round(
                    data?.data?.sections[1]?.totals?.budgetUsedPercentage
                  ) + "%"}
                </td>

                <td className={`${styles.td} text-right border hidden`}>
                  {formatNumber(
                    data?.data?.sections[1]?.totals?.budgetBalance
                  ) || "-"}
                </td>
                <td
                  className={`${styles.td} text-center border font-extrabold text-base hidden`}
                >
                  {Math.round(
                    data?.data?.sections[1]?.totals?.budgetBalancePercentage
                  ) + "%"}
                </td>
                {/* Render unique actual headers */}
                {actualHeaders?.map((_, index) => (
                  <td key={index} className={`${styles.td} text-right border`}>
                    {formatNumber(
                      calculateActualTotals(data?.data?.sections[1])[index]
                    ) || "0.00"}
                  </td>
                ))}
                {/* Render unique forecast headers */}
                {forecastHeaders?.map((_, index) => (
                  <td key={index} className={`${styles.td} text-right border`}>
                    <p className="flex flex-col justify-end">
                      <span>
                        {formatNumber(
                          calculateAmendedForecastTotals(
                            data?.data?.sections[1]
                          )[index]
                        ) || "0.00"}
                      </span>
                      <span className="text-[8px] text-green-700">
                        {formatNumber(
                          calculateForecastTotals(data?.data?.sections[1])[
                            index
                          ]
                        ) || "0.00"}
                      </span>
                    </p>
                  </td>
                ))}
                <td className={`${styles.td} text-right border`}>
                  {formatNumber(data?.data?.sections[1]?.subActualTotal) ||
                    "0.00"}
                </td>
                <td className={`${styles.td} text-right border`}>
                  <p className="flex flex-col justify-end">
                    <span>
                      {formatNumber(data?.data?.sections[1]?.subAmendedTotal) ||
                        "0.00"}
                    </span>
                    <span className="text-[8px] text-green-700">
                      {formatNumber(
                        data?.data?.sections[1]?.subForecastTotal
                      ) || "0.00"}
                    </span>
                  </p>
                </td>
              </tr>
            </tbody>
            {/* OVERALL TOTAL  ROW */}
            <tbody>
              <tr className="border-2 border-y-[#d1d5db] bg-green-50">
                <th
                  className={`${styles.td} border font-extrabold text-base`}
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
                  className={`${styles.td} border font-extrabold text-base`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#f0fdf4",
                  }}
                ></td>
                <td
                  className={`${styles.td} border font-extrabold text-right text-base`}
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
                  className={`${styles.td} text-center border font-extrabold text-base`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#f0fdf4",
                    textAlign: "center",
                  }}
                >
                  {formatPercentage(data?.data?.totals?.totalPercentage)}
                </td>

                {/* Render unique forecast headers */}
                {actualHeaders?.map((_, index) => (
                  <td
                    key={index}
                    className={`${styles.td} text-right border font-extrabold text-base`}
                  >
                    {formatNumber(
                      calculateActualTotals(data?.data?.sections[0])[index] +
                        calculateActualTotals(data?.data?.sections[1])[index]
                    ) || "0.00"}
                  </td>
                ))}

                {/* Render unique forecast headers */}
                {forecastHeaders?.map((_, index) => (
                  <td
                    key={index}
                    className={`${styles.td} text-right border font-extrabold text-base`}
                  >
                    <p className="flex flex-col justify-end">
                      <span>
                        {formatNumber(
                          calculateAmendedForecastTotals(
                            data?.data?.sections[0]
                          )[index] +
                            calculateAmendedForecastTotals(
                              data?.data?.sections[1]
                            )[index]
                        ) || "0.00"}
                      </span>
                      <span className="text-[8px] text-green-700 font-bold">
                        {formatNumber(
                          calculateForecastTotals(data?.data?.sections[0])[
                            index
                          ] +
                            calculateForecastTotals(data?.data?.sections[1])[
                              index
                            ]
                        ) || "0.00"}
                      </span>
                    </p>
                  </td>
                ))}

                <td
                  className={`${styles.td} text-right border font-extrabold text-base`}
                >
                  {formatNumber(data?.data?.totals?.totalActual) || "0.00"}
                </td>
                <td
                  className={`${styles.td} text-right border font-extrabold text-base`}
                >
                  <p className="flex flex-col justify-end">
                    <span>
                      {formatNumber(data?.data?.totals?.totalAmendedLine) ||
                        "0.00"}
                    </span>
                    <span className="text-[8px] text-green-700">
                      {formatNumber(data?.data?.totals?.totalForecast) ||
                        "0.00"}
                    </span>
                  </p>
                </td>
              </tr>
            </tbody>

            {/* BASELINE TOTAL ROW */}
            <tbody>
              <tr className="border-2 border-y-[#d1d5db] bg-amber-100">
                <th
                  className={`${styles.td} border font-extrabold text-base`}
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
                  className={`${styles.td} border font-extrabold text-base`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#fef3c7",
                  }}
                ></td>
                <td
                  className={`${styles.td} border font-extrabold text-right text-base`}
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
                  className={`${styles.td} text-center border font-extrabold text-base`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#fef3c7",
                    textAlign: "center",
                  }}
                >
                  {formatPercentage(data?.data?.totals?.totalPercentage)}
                </td>

                {/* Render unique forecast headers */}
                {actualHeaders?.map((_, index) => (
                  <td
                    key={index}
                    className={`${styles.td} text-right border font-extrabold text-base`}
                  >
                    {formatNumber(
                      calculateActualTotals(data?.data?.sections[0])[index] +
                        calculateActualTotals(data?.data?.sections[1])[index]
                    ) || "0.00"}
                  </td>
                ))}

                {/* Render unique forecast headers */}
                {forecastHeaders?.map((_, index) => (
                  <td
                    key={index}
                    className={`${styles.td} text-right border font-extrabold text-base`}
                  >
                    {formatNumber(
                      calculateForecastTotals(data?.data?.sections[0])[index] +
                        calculateForecastTotals(data?.data?.sections[1])[index]
                    ) || "0.00"}
                  </td>
                ))}

                <td
                  className={`${styles.td} text-right border font-extrabold text-base`}
                >
                  {formatNumber(data?.data?.totals?.totalActual) || "0.00"}
                </td>
                <td
                  className={`${styles.td} text-center border font-extrabold text-base`}
                >
                  {formatNumber(data?.data?.totals?.totalForecast) || "0.00"}
                </td>
              </tr>
            </tbody>
            <br />

            {/* AMENDED  TOTAL ROW */}
            <tbody>
              <tr className="border-2 border-y-[#d1d5db] bg-amber-50">
                <th
                  className={`${styles.td} border font-extrabold text-base`}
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
                  className={`${styles.td} border font-extrabold text-base`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#fffbeb",
                  }}
                ></td>
                <td
                  className={`${styles.td} border font-extrabold text-right text-base`}
                  style={{
                    position: "sticky",
                    left: 240,
                    zIndex: 10,
                    background: "#fffbeb",
                  }}
                >
                  {formatNumber(data?.data?.totals?.totalAmendedLine || "0")}
                </td>
                <td
                  className={`${styles.td} text-center border font-extrabold text-base`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#fffbeb",
                    textAlign: "center",
                  }}
                >
                  {/* {Math.round(data?.data?.totals?.totalPercentage) + "%"} */}
                  -
                </td>

                {/* Render unique forecast headers */}
                {actualHeaders?.map((_, index) => (
                  <td
                    key={index}
                    className={`${styles.td} text-right border font-extrabold text-base`}
                  >
                    {/* {formatNumber(
                      calculateActualTotals(data?.data?.sections[0])[index] +
                        calculateActualTotals(data?.data?.sections[1])[index]
                    ) || "0.00"} */}
                    -
                  </td>
                ))}

                {/* Render unique forecast headers */}
                {forecastHeaders?.map((_, index) => (
                  <td
                    key={index}
                    className={`${styles.td} text-right border font-extrabold text-base`}
                  >
                    {formatNumber(
                      calculateAmendedForecastTotals(data?.data?.sections[0])[
                        index
                      ] +
                        calculateAmendedForecastTotals(data?.data?.sections[1])[
                          index
                        ]
                    ) || "0.00"}
                  </td>
                ))}

                <td
                  className={`${styles.td} text-right border font-extrabold text-base`}
                >
                  {/* {formatNumber(data?.data?.totals?.totalActual) || "0.00"} */}
                  -
                </td>
                <td
                  className={`${styles.td} text-center border font-extrabold text-base`}
                >
                  {formatNumber(data?.data?.totals?.totalAmendedLine) || "0.00"}
                </td>
              </tr>
            </tbody>
            {/* ACTUAL LINE  TOTAL ROW */}
            <tbody>
              <tr className="border-2 border-y-[#d1d5db] bg-amber-100">
                <th
                  className={`${styles.td} border font-extrabold text-base`}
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
                  className={`${styles.td} border font-extrabold text-base`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#fef3c7",
                  }}
                ></td>
                <td
                  className={`${styles.td} border font-extrabold text-right text-base`}
                  style={{
                    position: "sticky",
                    left: 240,
                    zIndex: 10,
                    background: "#fef3c7",
                  }}
                >
                  {formatNumber(data?.data?.totals?.totalActualLine || "0")}
                </td>
                <td
                  className={`${styles.td} text-center border font-extrabold text-base`}
                  style={{
                    position: "sticky",
                    left: 360,
                    zIndex: 10,
                    background: "#fef3c7",
                    textAlign: "center",
                  }}
                >
                  {/* {Math.round(data?.data?.totals?.totalPercentage) + "%"} */}
                  -
                </td>

                {/* Render unique forecast headers */}
                {actualHeaders?.map((_, index) => (
                  <td
                    key={index}
                    className={`${styles.td} text-right border font-extrabold text-base`}
                  >
                    {formatNumber(
                      calculateActualTotals(data?.data?.sections[0])[index] +
                        calculateActualTotals(data?.data?.sections[1])[index]
                    ) || "0.00"}
                  </td>
                ))}

                {/* Render unique forecast headers */}
                {forecastHeaders?.map((_, index) => (
                  <td
                    key={index}
                    className={`${styles.td} text-right border font-extrabold text-base`}
                  >
                    {/* {formatNumber(
                      calculateAmendedForecastTotals(data?.data?.sections[0])[
                        index
                      ] +
                        calculateAmendedForecastTotals(data?.data?.sections[1])[
                          index
                        ]
                    ) || "0.00"} */}
                    -
                  </td>
                ))}

                <td
                  className={`${styles.td} text-right border font-extrabold text-base`}
                >
                  {formatNumber(data?.data?.totals?.totalActual) || "0.00"}
                </td>
                <td
                  className={`${styles.td} text-center border font-extrabold text-base`}
                >
                  {/* {formatNumber(data?.data?.totals?.totalForecast) || "0.00"} */}
                  -
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

const ForecastRow = ({ forecastHeaders, item, onSave, refetch }) => {
  const { id: project_id } = useParams();
  const [updateBudgetForecast, { data, isLoading, isSuccess, error }] =
    useUpdateBudgetForecastMutation();

  const [editMode, setEditMode] = useState(null);
  const [editedValue, setEditedValue] = useState({});

  const handleEditClick = (index, total) => {
    setEditMode(index);
    setEditedValue({ ...editedValue, [index]: total });
  };

  const handleInputChange = (index, value) => {
    setEditedValue({ ...editedValue, [index]: value });
  };

  const handleSave = (matchingForecast, index) => {
    console.log(matchingForecast);
    setEditMode(null);
    const reqBody = {
      project_id,
      forecasts: [
        {
          itemId: matchingForecast.itemId,
          costCode: matchingForecast.costCode,
          forecastId: matchingForecast._id,
          total: editedValue[index],
        },
      ],
    };
    updateBudgetForecast(reqBody);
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
  }, [isSuccess, error, data]);

  return (
    <>
      {forecastHeaders?.map((header, index) => {
        const matchingForecast = item.forecasts.find(
          (f) => f.from === header.from && f.to === header.to
        );

        // Include itemId and costCode in the matchingForecast object
        const enrichedForecast = matchingForecast
          ? {
              ...matchingForecast,
              itemId: item._id,
              costCode: item.costCode,
            }
          : null;

        const isEditing = editMode === index;

        return (
          <td key={index} className="p-2 border text-right">
            {isEditing ? (
              <>
                <Input
                  type="number"
                  value={editedValue[index] || ""}
                  placeholder={`Ex: 9`}
                  autoFocus
                  onChange={(e) => handleInputChange(index, e.target.value)}
                  min={0}
                  onBlur={() =>
                    enrichedForecast && handleSave(enrichedForecast, index)
                  }
                  className="w-full p-1 border"
                />
              </>
            ) : (
              <>
                <p className="flex flex-col justify-end">
                  <span className="">
                    {formatNumber(enrichedForecast?.amendedTotal) ||
                      enrichedForecast?.amendedTotal}
                  </span>
                  <span className="text-[8px] text-green-700 font-bold">
                    {formatNumber(enrichedForecast?.total) ||
                      enrichedForecast?.total}
                  </span>
                </p>

                {/* <button
                  disabled={isLoading}
                  className={`ml-2 ${
                    isLoading
                      ? "text-gray-500"
                      : "text-blue-500 hover:underline"
                  }`}
                  onClick={() =>
                    handleEditClick(index, enrichedForecast?.total || "")
                  }
                >
                  {isLoading ? "Saving..." : "Edit"}
                </button> */}
              </>
            )}
          </td>
        );
      })}
    </>
  );
};

const ActualRow = ({ actualHeaders, item, onSave, refetch }) => {
  console.log("item", item);
  const { id: project_id } = useParams();
  const [updateBudgetForecast, { data, isLoading, isSuccess, error }] =
    useUpdateBudgetForecastMutation();

  const [editMode, setEditMode] = useState(null);
  const [editedValue, setEditedValue] = useState({});

  const handleEditClick = (index, total) => {
    setEditMode(index);
    setEditedValue({ ...editedValue, [index]: total });
  };

  const handleInputChange = (index, value) => {
    setEditedValue({ ...editedValue, [index]: value });
  };

  const handleSave = (matchingForecast, index) => {
    console.log(matchingForecast);
    setEditMode(null);
    const reqBody = {
      project_id,
      forecasts: [
        {
          itemId: matchingForecast.itemId,
          costCode: matchingForecast.costCode,
          forecastId: matchingForecast._id,
          total: editedValue[index],
        },
      ],
    };
    updateBudgetForecast(reqBody);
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
  }, [isSuccess, error, data]);

  return (
    <>
      {actualHeaders?.map((header, index) => {
        const matchingForecast = item.actuals.find(
          (f) => f.from === header.from && f.to === header.to
        );

        // Include itemId and costCode in the matchingForecast object
        const enrichedForecast = matchingForecast
          ? {
              ...matchingForecast,
              itemId: item._id,
              costCode: item.costCode,
            }
          : null;

        const isEditing = editMode === index;

        return (
          <td key={index} className="p-2 border text-right">
            {isEditing ? (
              <>
                <Input
                  type="number"
                  value={editedValue[index] || ""}
                  placeholder={`Ex: 9`}
                  autoFocus
                  onChange={(e) => handleInputChange(index, e.target.value)}
                  min={0}
                  onBlur={() =>
                    enrichedForecast && handleSave(enrichedForecast, index)
                  }
                  className="w-full p-1 border"
                />
              </>
            ) : (
              <>
                {formatNumber(enrichedForecast?.total) ||
                  enrichedForecast?.total}
                {/* <button
                  disabled={isLoading}
                  className={`ml-2 ${
                    isLoading
                      ? "text-gray-500"
                      : "text-blue-500 hover:underline"
                  }`}
                  onClick={() =>
                    handleEditClick(index, enrichedForecast?.total || "")
                  }
                >
                  {isLoading ? "Saving..." : "Edit"}
                </button> */}
              </>
            )}
          </td>
        );
      })}
    </>
  );
};

export default FinalizedForecasts;
