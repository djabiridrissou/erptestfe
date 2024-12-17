import React, { useEffect, useState } from "react";
import {
  exportProjectsData,
  formatNumber,
  transformData,
} from "../utils/helperFunction";
import { styles } from "../styles";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { MdOutlineModeEditOutline } from "react-icons/md";
import { Input, Select } from "antd";
import Swal from "sweetalert2";
import { PiExportBold } from "react-icons/pi";
const { Option } = Select;
import {
  useActivatePricingScheduleMutation,
  useFetchActivatedPricingScheduleListQuery,
  useUpdateItemsForEstimateScheduleMutation,
} from "../redux/features/finance/pricing_estimate_schedule";
import {
  calculateTotal,
  calculateGrandTotal,
  calculateTenderPriceTotal,
} from "../utils/estimateFunction";
import { useParams } from "react-router-dom";
import CustomModal from "../utils/CustomModal";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

function countEstimateSchedules(estimate_schedules) {
  return estimate_schedules?.length || 0;
}


const ActivatedPricingSchedules = ({
  activatedPricingSchedule,
  schedules,
  refetch,
}: any) => {
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [selectedSubItemId, setSelectedSubItemId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [tableData, setTableData] = useState<any>([]);
  const [estimate_schedule_id, setEstimate_schedule_id] = useState("");
  const [price_schedule_id, setPrice_schedule_id] = useState("");
  const [add, setAdd] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const [searchTerm, setSearchTerm] = useState("");

  const [saveData, { data: savedData, isSuccess: saved, error: savingError }] =
    useUpdateItemsForEstimateScheduleMutation();

  const handleItemClick = (itemId) => {
    setPrice_schedule_id(itemId);
    setSelectedItemId((prev) => (prev === itemId ? null : itemId));
  };

  const handleSubItemClick = (subItemId, items) => {
    setEstimate_schedule_id(subItemId);
    setTableData(items);
    setSelectedSubItemId((prev) => (prev === subItemId ? null : subItemId));
  };

  const handleEditClick = () => setIsEditing(!isEditing);

  const handleInputChange = (index, field, value) => {
    const updatedData = [...tableData];
    updatedData[index] = { ...updatedData[index], [field]: value };
    setTableData(transformData(updatedData)?.items_to_assign);
  };

  const handleAddClick = () => {
    const newRow = {
      item_description: "",
      item_quantity: "",
      item_unit_cost: "",
      item_natural_code: "",
      account_sub_sub_item_id: "",
    };
    setTableData([...tableData, newRow]);
    setIsEditing(true);
  };

  const handleSaveClick = async () => {
    const result = await Swal.fire({
      title: "Save Data",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await saveData({
        project_schedule_id: activatedPricingSchedule?.data?._id,
        price_schedule_id,
        estimate_schedule_id,
        items_to_assign: transformData(tableData)?.items_to_assign,
      });
    }
  };

  useEffect(() => {
    if (saved) {
      const message = `${savedData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
        }
      });
    }
    if (savingError) {
      if ("data" in savingError) {
        const errorData = savingError as any;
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
  }, [saved, savingError]);

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddPricingSchedules}
          refetch={refetch}
          data={schedules}
        />
      )}
      <div className="bg-gray-100 p-6 flex flex-col items-center w-full">
        <div className="bg-white shadow-xl rounded-lg p-6 w-full max-w-4xl">
          <h1 className="text-2xl font-bold text-gray-800 mb-8 text-center">
            Selected Price Schedules
          </h1>
          <div className="flex justify-end mb-2">
            <button
              className={`${styles.primary_button}`}
              onClick={() => setAdd(true)}
              hidden={user?.type == "CHIEF EXECUTIVE OFFICER"}
            >
              <LiaPlusSquareSolid size={18} />
              <span className="ml-2 max-md:hidden font-medium">Add</span>
            </button>
          </div>
          <div className="mb-4  gap-4 justify-end hidden">
            <button
              className="flex items-center bg-gray-800 text-white px-4 py-2 rounded-lg shadow hover:bg-gray-700 transition"
              onClick={() =>
                exportProjectsData(
                  "project-schedule/summarycc-report?projectScheduleId=673874d9feb735b01d81bda9",
                  "CC"
                )
              }
            >
              <PiExportBold size={15} />
              <span className="ml-2 hidden sm:block font-medium">
                Export CC
              </span>
            </button>
            <button
              className="flex items-center bg-gray-800 text-white px-4 py-2 rounded-lg shadow hover:bg-gray-700 transition"
              onClick={() =>
                exportProjectsData(
                  "project-schedule/summarysheet-report?projectScheduleId=673874d9feb735b01d81bda9",
                  "Summary Sheet"
                )
              }
            >
              <PiExportBold size={15} />
              <span className="ml-2 hidden sm:block font-medium">
                Export Summary Sheet
              </span>
            </button>
            <button
              className="flex items-center bg-gray-800 text-white px-4 py-2 rounded-lg shadow hover:bg-gray-700 transition"
              onClick={() =>
                exportProjectsData(
                  "project-schedule/summarybreakdown-report?projectScheduleId=673874d9feb735b01d81bda9",
                  "Break Down"
                )
              }
            >
              <PiExportBold size={15} />
              <span className="ml-2 hidden sm:block font-medium">
                Export Breakdown
              </span>
            </button>
          </div>
          <table className="w-full border-collapse border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left py-3 px-4 border-b text-gray-700 font-bold">
                  Pricing Schedules
                </th>
                {/* <th className="py-3 px-4 border-b text-gray-700 font-bold text-center">
                  No. of Estimate Schedules
                </th> */}
                <th className="py-3 px-4 border-b text-gray-700 font-bold text-right">
                  Amount ($)
                </th>
              </tr>
            </thead>
            <tbody>
              {activatedPricingSchedule?.data?.price_schedules?.map((item) => (
                <React.Fragment key={item.price_schedule_id}>
                  {/* Main Row */}
                  <tr
                    className="cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all my-4 border-spacing-4"
                    // onClick={() => handleItemClick(item.price_schedule_id)}
                  >
                    <td className="py-4 px-4 border-b bg-white font-semibold text-gray-700">
                      {item.price_schedule_description}
                    </td>
                    {/* <td className="py-4 px-4 border-b bg-white font-semibold text-gray-700 text-center">
                      {countEstimateSchedules(item?.estimate_schedules)}
                    </td> */}
                    <td className="py-4 px-4 border-b bg-white text-right font-extrabold">
                      {formatNumber(
                        calculateGrandTotal(item?.estimate_schedules) || "0.00"
                      )}
                    </td>
                  </tr>

                  {/* Details Row */}
                  {selectedItemId === item.price_schedule_id && (
                    <React.Fragment key={item._id}>
                      {item?.estimate_schedules?.map((subItem) => (
                        <React.Fragment key={subItem?.estimate_schedule_id}>
                          <tr
                            className="cursor-pointer bg-white"
                            onClick={() =>
                              handleSubItemClick(
                                subItem.estimate_schedule_id,
                                subItem?.items
                              )
                            }
                            hidden={
                              !calculateTotal(subItem?.items) &&
                              activatedPricingSchedule?.data?.is_confirmed
                            }
                          >
                            <td colSpan={2} className="py-2 px-4 border-b">
                              <div className="bg-gray-100 p-4 w-[93%] float-right border rounded shadow">
                                <span className="flex justify-between">
                                  {subItem?.estimate_schedule_description}
                                  <span>
                                    $
                                    {formatNumber(
                                      calculateTotal(subItem?.items) || "0.00"
                                    )}
                                  </span>
                                </span>
                              </div>
                            </td>
                          </tr>

                          {selectedSubItemId ==
                            subItem?.estimate_schedule_id && (
                            <tr key={subItem?.estimate_schedule_id}>
                              <td colSpan={2} className="py-2 px-4 border-b ">
                                <div className="bg-[#f0f9ff] p-4 w-[90%] float-right border rounded shadow">
                                  <section className="flex items-center justify-between mb-2">
                                    <div className=""></div>
                                    <div className="flex gap-1 py-3">
                                      <button
                                        className={`${styles.primary_button} !p-2 rounded-sm !bg-green-700 hover:bg-green-500 disabled:!bg-green-200`}
                                        onClick={handleAddClick}
                                        // disabled={item?.estimateItem?.sent_md}
                                      >
                                        <LiaPlusSquareSolid size={18} />
                                      </button>
                                      {
                                        <button
                                          className="!p-2 rounded-sm !bg-yellow-500 hover:bg-yellow-400 disabled:!bg-yellow-100"
                                          onClick={handleSaveClick}
                                          // disabled={item?.estimateItem?.sent_md}
                                        >
                                          Save
                                        </button>
                                      }
                                      <button
                                        className={`${styles.primary_button} !p-2 rounded-sm !bg-blue-500 hover:bg-blue-500 disabled:!bg-blue-300`}
                                        onClick={handleEditClick}
                                        // disabled={item?.estimateItem?.sent_md}
                                      >
                                        <MdOutlineModeEditOutline size={18} />
                                      </button>
                                    </div>
                                  </section>

                                  <div className="table-wrapper max-h-[50vh] overflow-y-auto bg-white rounded-sm shadow-sm">
                                    <table className={`${styles.table}`}>
                                      <thead
                                        className={`${styles.thead} bg-white capitalize`}
                                      >
                                        <tr>
                                          <th
                                            className={`${styles.wide_tb_th}`}
                                          >
                                            Description
                                          </th>
                                          <th className={`${styles.th}`}>
                                            Qty
                                          </th>
                                          <th className={`${styles.th}`}>
                                            Unit Cost (Ex)
                                          </th>
                                          <th className={`${styles.th}`}>
                                            Total (Ex)
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {tableData?.map((item, index) => (
                                          <tr
                                            key={index}
                                            className="bg-gray-50 hover:bg-gray-100 cursor-pointer border-b-2 border-b-gray-300"
                                          >
                                            {/* Editable cells */}
                                            <td className="px-4 py-2">
                                              {isEditing ? (
                                                <Select
                                                  showSearch
                                                  placeholder="Select Item"
                                                  optionFilterProp="label"
                                                  style={{
                                                    width: "100%",
                                                  }}
                                                  value={item.item_description}
                                                  onChange={(value) =>
                                                    handleInputChange(
                                                      index,
                                                      "item_description",
                                                      value
                                                    )
                                                  }
                                                  onSearch={(value) =>
                                                    setSearchTerm(value)
                                                  }
                                                  filterOption={(
                                                    input,
                                                    option
                                                  ) =>
                                                    (option?.label as string)
                                                      ?.toLowerCase()
                                                      ?.includes(
                                                        searchTerm.toLowerCase()
                                                      )
                                                  }
                                                >
                                                  {subItem?.available_codes &&
                                                    subItem?.available_codes
                                                      ?.length > 0 &&
                                                    subItem?.available_codes
                                                      .filter((accountItem) => {
                                                        return !tableData.some(
                                                          (tableItem) =>
                                                            tableItem.item_natural_code ===
                                                              accountItem.naturalCode ||
                                                            tableItem.item_description ===
                                                              accountItem.description ||
                                                            tableItem.account_sub_sub_item_id ===
                                                              accountItem._id
                                                        );
                                                      })
                                                      .filter(
                                                        (accountItem) =>
                                                          !searchTerm ||
                                                          `${accountItem.naturalCode} - ${accountItem.description}`
                                                            .toLowerCase()
                                                            .includes(
                                                              searchTerm.toLowerCase()
                                                            )
                                                      )
                                                      .map((accountItem, i) => (
                                                        <Option
                                                          key={i}
                                                          value={`${accountItem.description}-${accountItem.naturalCode}-${accountItem._id}`}
                                                          label={`${accountItem.naturalCode} - ${accountItem.description}`}
                                                          title={`${accountItem.description}`}
                                                        >
                                                          {
                                                            accountItem.description
                                                          }{" "}
                                                          -{" "}
                                                          {
                                                            accountItem.naturalCode
                                                          }
                                                        </Option>
                                                      ))}
                                                </Select>
                                              ) : (
                                                item?.item_description
                                              )}
                                            </td>

                                            <td className="px-4 py-2">
                                              {isEditing ? (
                                                <Input
                                                  type="number"
                                                  value={item.item_quantity}
                                                  onChange={(e) =>
                                                    handleInputChange(
                                                      index,
                                                      "item_quantity",
                                                      e.target.value
                                                    )
                                                  }
                                                  className="w-full"
                                                />
                                              ) : (
                                                `${item.item_quantity || "0"}`
                                              )}
                                            </td>
                                            <td className="px-4 py-2">
                                              {isEditing ? (
                                                <Input
                                                  type="number"
                                                  value={item.item_unit_cost}
                                                  onChange={(e) =>
                                                    handleInputChange(
                                                      index,
                                                      "item_unit_cost",
                                                      e.target.value
                                                    )
                                                  }
                                                  className="w-full"
                                                  prefix="$"
                                                />
                                              ) : (
                                                `$${
                                                  formatNumber(
                                                    item.item_unit_cost
                                                  ) || "0.00"
                                                }`
                                              )}
                                            </td>
                                            <td className={`${styles.td}`}>
                                              $
                                              {formatNumber(item?.total) ||
                                                "0.00"}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </React.Fragment>
                  )}
                </React.Fragment>
              ))}
            </tbody>
            <tbody>
              <tr className="text-right">
                <td colSpan={3} className="p-4 text-xl">
                  <span className="flex gap-4 justify-end text-black">
                    <span className="font-bold">Tender Price Total:</span>
                    <span className="font-extrabold">
                      {formatNumber(
                        calculateTenderPriceTotal(
                          activatedPricingSchedule?.data?.price_schedules
                        ) || "0.00"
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

const AddPricingSchedules = ({ setOpen, refetch, data }: any) => {
  const { id: project_id } = useParams();

  const [
    activatePricingSchedule,
    {
      data: activatedData,
      isLoading: activating,
      isSuccess: activated,
      error: activationError,
    },
  ] = useActivatePricingScheduleMutation();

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
          setOpen();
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
    <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-4xl">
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
  );
};

export default ActivatedPricingSchedules;
