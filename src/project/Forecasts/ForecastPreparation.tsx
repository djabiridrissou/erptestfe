import { useParams } from "react-router-dom";
import {
  useCompleteBudgetForecastMutation,
  useFetchProjectBudgetQuery,
  useUpdateBudgetForecastMutation,
  useDeleteBudgetForecastMutation,
} from "../../redux/features/finance/budget";
import Loader from "../../components/Loader";
import { styles } from "../../styles";
import { formatNumber } from "../../utils/helperFunction";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { FaSave, FaCheckDouble } from "react-icons/fa";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Input } from "antd";
import toast from "react-hot-toast";
import CreateForecast from "./CreateForecast";
import CustomModal from "../../utils/CustomModal";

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
  budgetBalancePercentage: number;
  forecasts: Forecast[];
  _id: string;
}

const ForecastPreparation = () => {
  const { id: project_id } = useParams();
  const [add, setAdd] = useState(false);

  const { data, isLoading, refetch } = useFetchProjectBudgetQuery({
    project_id,
  });

  const [updateBudgetForecast] = useUpdateBudgetForecastMutation();

  const [
    runFinal,
    { data: finalizedData, isSuccess: finalizedSuccess, error: finalError },
  ] = useCompleteBudgetForecastMutation();

  const [
    removeForecast,
    { data: removedForecast, isSuccess: removedSucess, error: removeError },
  ] = useDeleteBudgetForecastMutation();

  const forecastHeaders = data?.data[0]?.sections
    ?.flatMap((section: any) =>
      section.items.flatMap((item: ItemData) =>
        item.forecasts.map((f) => ({
          from: f.from,
          to: f.to,
          index: f.index,
          costCode: item.costCode,
          forecastId: f._id,
          itemId: item._id,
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

  // complete forecasts
  const handleCompleteForecast = async () => {
    const result = await Swal.fire({
      title: "Finalize Forecast?",
      text: "Are you sure you want to finalize the forecasts for this budget? This action cannot be undone.",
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
          text: errorData?.data?.message || "Something went wrong!",
          icon: "error",
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [finalizedSuccess, finalError]);

  //remove forecast
  const handleRemoveMilestone = async (index: any) => {
    const result = await Swal.fire({
      title: "Remove Milestone",
      text: "Are you sure you want to delete this milestone? This action cannot be undone.",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#FF0000",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await removeForecast({ project_id, index });
    }
  };

  useEffect(() => {
    if (removedSucess) {
      const message = `${removedForecast?.message}` || "Completed";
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
    if (removeError) {
      if ("data" in removeError) {
        const errorData = removeError as any;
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
  }, [removedSucess, removeError]);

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
      <div className="bg-white p-2">
        <h1 className="text-lg mb-3 font-medium text-black">
          Forecast & Actual
        </h1>

        <div className="flex gap-4 justify-end mb-3">
          <button
            className={`${styles.primary_button} hidden bg-blue-600 hover:bg-blue-800`}
            onClick={() => setAdd(true)}
          >
            <LiaPlusSquareSolid size={20} />
            <span className="max-md:hidden font-medium">Add Milestone</span>
          </button>

          <button
            className={`${styles.primary_button} bg-amber-600 hover:bg-amber-800 hidden`}
            //   onClick={() => setAdd(true)}
          >
            <FaSave size={15} />
            <span className="ml-2 max-md:hidden font-medium">Save</span>
          </button>

          <button
            className={`${styles.primary_button} bg-green-700 hover:bg-green-900`}
            onClick={handleCompleteForecast}
          >
            <FaCheckDouble size={15} />
            <span className="ml-2 max-md:hidden font-medium">Complete</span>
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
                  className={`${styles.th} border text-center`}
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
                <th className={`${styles.wide_tb_th} border text-right`}>
                  Total Budget Used ($)
                </th>
                <th className={`${styles.th} border text-center`}>%</th>
                <th className={`${styles.wide_tb_th} border text-right`}>
                  Budget Balance ($)
                </th>
                <th className={`${styles.th} border  text-center`}>%</th>
                {/* Add forecast headers */}
                {forecastHeaders?.map((forecast, i) => (
                  <th
                    title="Click to remove this forecast"
                    // onClick={()=> handleRemoveMilestone(forecast.index)}
                    key={i}
                    className={`${styles.wide_tb_th} border text-right bg-red-700 text-white !cursor-pointer`}
                  >
                    {`${formatDate(forecast.from)} - ${formatDate(
                      forecast.to
                    )} `}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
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
                      {Math.round(item?.percentage) + "%" || "-"}
                    </td>
                    <td className="p-2 border text-right">
                      {formatNumber(item?.totalBudgetUsed) || "0.00"}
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
                    {/* Render forecast totals */}
                    <ForecastRow
                      forecastHeaders={forecastHeaders}
                      item={item}
                      onSave={updateBudgetForecast}
                      refetch={refetch}
                    />
                  </tr>
                )
              )}
            </tbody>

            {/* the first section sub total tbody */}
            <tbody>
              <tr className="border-2 border-y-[#d1d5db]  bg-amber-50">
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
                    "0.00"}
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
                  {formatNumber(data?.data[0]?.sections[0]?.budgetUsed) ||
                    "0.00"}
                </td>

                <td className={`${styles.td} text-center border text-base`}>
                  {(data?.data[0]?.sections[0]?.totals?.budgetUsedPercentage &&
                    Math.round(
                      data?.data[0]?.sections[0]?.totals?.budgetUsedPercentage
                    ) + "%") ||
                    "-"}
                </td>

                <td className={`${styles.td} text-right border text-base`}>
                  {formatNumber(
                    data?.data[0]?.sections[0]?.totals?.budgetBalance
                  ) || "0.00"}
                </td>

                <td className={`${styles.td} text-center border text-base`}>
                  {(data?.data[0]?.sections[0]?.totals
                    ?.budgetBalancePercentage &&
                    Math.round(
                      data?.data[0]?.sections[0]?.totals
                        ?.budgetBalancePercentage
                    ) + "%") ||
                    "-"}
                </td>

                {/* Render unique forecast headers */}
                {forecastHeaders?.map((_, index) => (
                  <td
                    key={index}
                    className={`${styles.td} text-right border text-base`}
                  >
                    {formatNumber(
                      calculateForecastTotals(data?.data[0]?.sections[0])[index]
                    ) || "0.00"}
                  </td>
                ))}
              </tr>
            </tbody>

            <tbody>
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
                      {Math.round(item?.percentage) + "%" || "-"}
                    </td>
                    <td className="p-2 border text-right">
                      {formatNumber(item?.totalBudgetUsed) || "0.00"}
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
                    {/* Render forecast totals */}
                    <ForecastRow
                      forecastHeaders={forecastHeaders}
                      item={item}
                      onSave={updateBudgetForecast}
                      refetch={refetch}
                    />
                  </tr>
                )
              )}
            </tbody>

            {/* the second section sub total tbody */}
            <tbody>
              <tr className="border-2 border-y-[#d1d5db]  bg-amber-50">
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
                  {formatNumber(data?.data[0]?.sections[1]?.totals?.budget) ||
                    "0.00"}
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
                  {formatNumber(data?.data[0]?.sections[1]?.budgetUsed) ||
                    "0.00"}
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
                  ) || "0.00"}
                </td>
                <td className={`${styles.td} text-center border text-base`}>
                  {(data?.data[0]?.sections[1]?.totals
                    ?.budgetBalancePercentage &&
                    Math.round(
                      data?.data[0]?.sections[1]?.totals
                        ?.budgetBalancePercentage
                    ) + "%") ||
                    "-"}
                </td>
                {/* Render unique forecast headers */}
                {forecastHeaders?.map((_, index) => (
                  <td
                    key={index}
                    className={`${styles.td} text-right border text-base`}
                  >
                    {formatNumber(
                      calculateForecastTotals(data?.data[0]?.sections[1])[index]
                    ) || "0.00"}
                  </td>
                ))}
              </tr>
            </tbody>
            {/* Tender price total row */}
            <tbody>
              <tr className="border-4 border-y-[#d1d5db] bg-green-50">
                <th
                  className={`${styles.td} border font-extrabold text-lg`}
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
                  className={`${styles.td} border font-extrabold text-lg`}
                  style={{
                    position: "sticky",
                    left: 120,
                    zIndex: 10,
                    background: "#f0fdf4",
                  }}
                ></td>
                <td
                  className={`${styles.td} border font-extrabold text-right text-lg`}
                  style={{
                    position: "sticky",
                    left: 240,
                    zIndex: 10,
                    background: "#f0fdf4",
                  }}
                >
                  {formatNumber(data?.data[0]?.totals?.totalBudget)}
                </td>
                <td
                  className={`${styles.td} text-center border font-extrabold text-lg`}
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
                  className={`${styles.td} text-right border font-extrabold text-lg`}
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

                <td
                  className={`${styles.td} text-center border font-extrabold text-lg`}
                >
                  {(data?.data[0]?.totals?.totalBudgetUsedPercentage &&
                    Math.round(
                      data?.data[0]?.totals?.totalBudgetUsedPercentage
                    ) + "%") ||
                    "-"}
                </td>

                <td
                  className={`${styles.td} text-right border font-extrabold text-lg`}
                >
                  {formatNumber(data?.data[0]?.totals?.totalBudgetBalance) ||
                    "-"}
                </td>
                <td
                  className={`${styles.td} text-center border font-extrabold text-lg`}
                >
                  {(data?.data[0]?.totals?.totalBudgetBalancePercentage &&
                    Math.round(
                      data?.data[0]?.totals?.totalBudgetBalancePercentage
                    ) + "%") ||
                    "-"}
                </td>
                {/* Render unique forecast headers */}
                {forecastHeaders?.map((_, index) => (
                  <td
                    key={index}
                    className={`${styles.td} text-right border font-extrabold text-lg`}
                  >
                    {formatNumber(
                      calculateForecastTotals(data?.data[0]?.sections[0])[
                        index
                      ] +
                        calculateForecastTotals(data?.data[0]?.sections[1])[
                          index
                        ]
                    ) || "-"}
                  </td>
                ))}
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
          total: editedValue[index] || 0,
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
  }, [isSuccess, error]);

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
          <td
            key={index}
            className="p-2 border text-right"
            onDoubleClick={() =>
              handleEditClick(index, enrichedForecast?.total || "")
            }
          >
            {isEditing ? (
              <>
                <Input
                  type="number"
                  value={editedValue[index] || ""}
                  placeholder={`Ex: 989.87`}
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
                <span
                  onDoubleClick={() =>
                    handleEditClick(index, enrichedForecast?.total || "")
                  }
                >
                  {formatNumber(enrichedForecast?.total) ||
                    enrichedForecast?.total}
                </span>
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

export default ForecastPreparation;
