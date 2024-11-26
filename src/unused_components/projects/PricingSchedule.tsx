import { useEffect, useState } from "react";
import {
  usePricingScheduleListQuery,
  useActivatePricingScheduleMutation,
  useFetchActivatedPricingScheduleListQuery,
  useFetchActivatedPricingScheduleListByProjectIdQuery,
} from "../../redux/features/finance/pricing_estimate_schedule";
import Swal from "sweetalert2";
import { useParams } from "react-router-dom";
import ActivatedPricingSchedules from "../ActivatedPricingSchedules";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";

const PricingSchedule = () => {
  const { id: project_id } = useParams();
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const [
    activatePricingSchedule,
    {
      data: activatedData,
      isLoading: activating,
      isSuccess: activated,
      error: activationError,
    },
  ] = useActivatePricingScheduleMutation();

  const { data } = usePricingScheduleListQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "description",
    sortOrder: "asc",
  });

  const { data: activatedPricingScheduleByProject, refetch } =
    useFetchActivatedPricingScheduleListByProjectIdQuery({ project_id });

  const {
    data: alreadyActivatedPricingSchedule,
    refetch: refetchActivatedPricingSchedule,
  } = useFetchActivatedPricingScheduleListQuery({ project_id });

  const [selectedItems, setSelectedItems] = useState([]);

  const idsArray =
    alreadyActivatedPricingSchedule?.data?.map(
      (item) => item.price_schedule_id
    ) || [];

  const handleCheckboxChange = (id) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleActivate = async () => {
    const result = await Swal.fire({
      title: "Activate Pricing Schedule?",
      text: "Are you sure you want to activate these selected pricing schedule(s)?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, Activate",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await activatePricingSchedule({
        project_id,
        price_schedule_ids: selectedItems,
      });
    }
  };

  useEffect(() => {
    if (activated) {
      const message = `${activatedData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
          refetchActivatedPricingSchedule();
          setSelectedItems([]);
        }
      });
    }
    if (activationError) {
      if ("data" in activationError) {
        const errorData = activationError as any;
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
  }, [activated, activationError]);
  return (
    <>
      <div className="bg-gray-100  p-6 flex">
        <div
          className="bg-white shadow-lg rounded-lg p-8 w-full max-w-4xl"
          hidden={
            alreadyActivatedPricingSchedule?.data?.length > 0 ||
            user?.type == "CHIEF EXECUTIVE OFFICER"
          }
        >
          <h1 className="text-2xl font-semibold text-gray-700 mb-6 text-center">
            Select Price Schedules
          </h1>
          <ul className="space-y-4">
            {data?.data
              ?.filter((item) => !idsArray.includes(item._id)) // Exclude items with IDs in idsArray
              .map((item) => (
                <li
                  key={item._id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-md shadow-sm"
                >
                  <span className="text-gray-800">{item.description}</span>
                  <input
                    type="checkbox"
                    value={item._id}
                    onChange={() => handleCheckboxChange(item._id)}
                    checked={selectedItems.includes(item._id)}
                    className="h-5 w-5 text-blue-600 focus:ring focus:ring-blue-200 border-gray-300 rounded"
                  />
                </li>
              ))}
          </ul>
          <button
            onClick={handleActivate}
            className="mt-6 w-full bg-gray-700 hover:bg-gray-800 text-white py-2 px-4 rounded-lg font-semibold shadow-md transition duration-300"
            disabled={activating}
          >
            {activating ? "Activating..." : "Activate"}
          </button>
        </div>
        {alreadyActivatedPricingSchedule?.data && (
          <ActivatedPricingSchedules
            activatedPricingSchedule={activatedPricingScheduleByProject}
            schedules={data}
            refetch={refetch}
          />
        )}
      </div>
    </>
  );
};

export default PricingSchedule;
