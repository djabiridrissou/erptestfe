import React, { useEffect, useState } from "react";

import { formatNumber, transformData } from "../utils/helperFunction";
import { useParams } from "react-router-dom";
import { styles } from "../styles";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { MdOutlineModeEditOutline } from "react-icons/md";
import { Input, Select } from "antd";
import Swal from "sweetalert2";
import { TiCancel } from "react-icons/ti";
import { IoMdCheckmark } from "react-icons/io";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
const { Option } = Select;
import {
  useFetchActivatedPricingScheduleListByProjectIdQuery,
  useUpdateItemsForEstimateScheduleMutation,
  useMakeDecisionByMdMutation,
  useMdFinalizeSchedulesMutation,
} from "../redux/features/finance/pricing_estimate_schedule";
import {
  calculateTotal,
  calculateGrandTotal,
  calculateTenderPriceTotal,
} from "../utils/estimateFunction";
import { LuFlagTriangleLeft } from "react-icons/lu";
import { FaCheck } from "react-icons/fa";

const MDApprovals = () => {
  const { id: project_id } = useParams();
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [selectedSubItemId, setSelectedSubItemId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [tableData, setTableData] = useState<any>([]);
  const [estimate_schedule_id, setEstimate_schedule_id] = useState("");
  const [price_schedule_id, setPrice_schedule_id] = useState("");
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const [searchTerm, setSearchTerm] = useState("");

  const { data: activatedPricingSchedule, refetch } =
    useFetchActivatedPricingScheduleListByProjectIdQuery({ project_id });

  const [saveData, { data: savedData, isSuccess: saved, error: savingError }] =
    useUpdateItemsForEstimateScheduleMutation();

  const [
    runFinal,
    { data: finalizedData, isSuccess: finalizedSuccess, error: finalError },
  ] = useMdFinalizeSchedulesMutation();

  const [
    makeDecision,
    { data: decisionData, isSuccess: decisionMade, error: decisionError },
  ] = useMakeDecisionByMdMutation();

  const handleItemClick = (itemId) => {
    setPrice_schedule_id(itemId);
    setSelectedItemId((prev) => (prev === itemId ? null : itemId));
    setSelectedSubItemId(null);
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

  const handleDecisionMaking = async (validate, estimate_item_id) => {
    const result = await Swal.fire({
      title: "Confirm Your Decision",
      text: "Would you like to proceed with this action?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes",
      cancelButtonText: "Cancel",
      ...(validate === false && {
        input: "textarea",
        inputPlaceholder: "Enter your note here...",
        inputValidator: (value) => {
          if (!value) {
            return "Please provide a note before proceeding.";
          }
        },
      }),
    });

    if (result.isConfirmed) {
      const note = result.value || ""; // If there's no input, note will be an empty string

      await makeDecision({
        valid: validate,
        project_schedule_id: activatedPricingSchedule?.data?._id,
        notes: note,
      });
    }
  };

  useEffect(() => {
    if (decisionMade) {
      const message = `${decisionData?.message}` || "Completed";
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
    if (decisionError) {
      if ("data" in decisionError) {
        const errorData = decisionError as any;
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
  }, [decisionMade, decisionError]);

  const handleFinalBudgetRun = async () => {
    const result = await Swal.fire({
      title: "Finalize Budget?",
      text: "Are you sure you want to finalize? This action will make it a final budget and cannot be undone.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, Finalize",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await runFinal({
        projectScheduleId: activatedPricingSchedule?.data?._id,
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

  return (
    <>
      {activatedPricingSchedule?.data?.is_sent_md && (
        <div className="bg-gray-100 min-h-screen p-6 flex flex-col items-center">
          <div className="bg-white shadow-xl rounded-lg p-6 w-full max-w-4xl">
            <h1 className="text-2xl font-bold text-gray-800 mb-8 text-center">
              Selected Price Schedules
            </h1>
            <div className="mb-4 flex gap-4 justify-end">
              <div
                className="flex gap-4"
                hidden={user.type === "FINANCIAL CONTROLLER"}
              >
                <button
                  className={`${styles.primary_button} !bg-blue-700 hover:bg-blue-600 font-bold disabled:!bg-blue-100`}
                  onClick={handleFinalBudgetRun}
                  disabled={
                    !activatedPricingSchedule?.data?.edit_md ||
                    activatedPricingSchedule?.data?.is_confirmed
                  }
                >
                  {"Finalize"}
                </button>
              </div>
            </div>
            <table className="w-full border-collapse border border-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left py-3 px-4 border-b text-gray-700 font-bold">
                    Pricing Schedules
                  </th>
                  <th className="py-3 px-4 border-b text-gray-700 font-bold text-right">
                    Amount ($)
                  </th>
                </tr>
              </thead>
              <tbody>
                {activatedPricingSchedule?.data?.price_schedules?.map(
                  (item) => (
                    <React.Fragment key={item.price_schedule_id}>
                      {/* Main Row */}
                      <tr
                        className={`cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all my-4 border-spacing-4 ${
                          selectedItemId == item.price_schedule_id &&
                          "font-extrabold text-2xl border-4 border-amber-500"
                        }`}
                        onClick={() => handleItemClick(item.price_schedule_id)}
                      >
                        <td className="py-4 px-4 border-b bg-white font-semibold text-gray-700">
                          <span className="flex gap-3 items-center">
                            {!calculateGrandTotal(item?.estimate_schedules) ? (
                              <span
                                className="border border-amber-400 bg-amber-400 text-gray-600 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-amber-500 transition-all duration-300 cursor-pointer"
                                title="This item is incomplete"
                              >
                                <LuFlagTriangleLeft />
                              </span>
                            ) : (
                              <span
                                className="border border-600-400 bg-green-600 text-gray-600 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-green-500 transition-all duration-300 cursor-pointer"
                                title="This item is incomplete"
                              >
                                <FaCheck />
                              </span>
                            )}
                            {item.price_schedule_description}
                          </span>{" "}
                        </td>
                        <td className="py-4 px-4 border-b bg-white text-right">
                          {formatNumber(
                            calculateGrandTotal(item?.estimate_schedules) ||
                              "0.00"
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
                                <td colSpan={3} className="py-2 px-4 border-b">
                                  <div
                                    className={`bg-gray-100 p-4 w-[93%] float-right border rounded shadow ${
                                      selectedSubItemId ==
                                        subItem.estimate_schedule_id &&
                                      "text-xl border ring-2 ring-amber-500"
                                    }`}
                                  >
                                    <span className="flex justify-between">
                                      {subItem?.estimate_schedule_description}
                                      <span>
                                        $
                                        {formatNumber(
                                          calculateTotal(subItem?.items) ||
                                            "0.00"
                                        )}
                                      </span>
                                    </span>
                                  </div>
                                </td>
                              </tr>

                              {selectedSubItemId ==
                                subItem?.estimate_schedule_id && (
                                <tr key={subItem?.estimate_schedule_id}>
                                  <td
                                    colSpan={2}
                                    className="py-2 px-4 border-b "
                                  >
                                    <div className="bg-[#f0f9ff] p-4 w-[90%] float-right border rounded shadow">
                                      <section className="flex items-center justify-between mb-2">
                                        <div className=""></div>
                                        <div className="flex gap-1 py-3">
                                          <button
                                            className={`${styles.primary_button} !p-2 rounded-sm !bg-green-700 hover:bg-green-500 disabled:!bg-green-200`}
                                            onClick={handleAddClick}
                                            disabled={
                                              !activatedPricingSchedule?.data
                                                ?.edit_md ||
                                              activatedPricingSchedule?.data
                                                ?.is_confirmed
                                            }
                                          >
                                            <LiaPlusSquareSolid size={18} />
                                          </button>
                                          {
                                            <button
                                              className="!p-2 rounded-sm !bg-yellow-500 hover:bg-yellow-400 disabled:!bg-yellow-100"
                                              onClick={handleSaveClick}
                                              disabled={
                                                !activatedPricingSchedule?.data
                                                  ?.edit_md ||
                                                activatedPricingSchedule?.data
                                                  ?.is_confirmed
                                              }
                                            >
                                              Save
                                            </button>
                                          }
                                          <button
                                            className={`${styles.primary_button} !p-2 rounded-sm !bg-blue-500 hover:bg-blue-500 disabled:!bg-blue-300`}
                                            onClick={handleEditClick}
                                            disabled={
                                              !activatedPricingSchedule?.data
                                                ?.edit_md ||
                                              activatedPricingSchedule?.data
                                                ?.is_confirmed
                                            }
                                          >
                                            <MdOutlineModeEditOutline
                                              size={18}
                                            />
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
                                                      value={
                                                        item.item_description
                                                      }
                                                      onChange={(value) =>
                                                        handleInputChange(
                                                          index,
                                                          "item_description",
                                                          value
                                                        )
                                                      }
                                                      onSearch={(value) =>
                                                        setSearchTerm(value)
                                                      } // Update search term on search input
                                                      filterOption={
                                                        (input, option) =>
                                                          (
                                                            option?.label as string
                                                          )
                                                            ?.toLowerCase()
                                                            ?.includes(
                                                              searchTerm.toLowerCase()
                                                            ) // Use searchTerm state for filtering
                                                      }
                                                    >
                                                      {subItem?.available_codes &&
                                                        subItem?.available_codes
                                                          ?.length > 0 &&
                                                        subItem?.available_codes
                                                          .filter(
                                                            (accountItem) => {
                                                              return !tableData.some(
                                                                (tableItem) =>
                                                                  tableItem.item_natural_code ===
                                                                    accountItem.naturalCode || // Match by natural code
                                                                  tableItem.item_description ===
                                                                    accountItem.description || // Match by description
                                                                  tableItem.account_sub_sub_item_id ===
                                                                    accountItem._id // Match by account ID
                                                              );
                                                            }
                                                          )
                                                          .filter(
                                                            (accountItem) =>
                                                              !searchTerm ||
                                                              `${accountItem.naturalCode} - ${accountItem.description}`
                                                                .toLowerCase()
                                                                .includes(
                                                                  searchTerm.toLowerCase()
                                                                )
                                                          )
                                                          .map(
                                                            (
                                                              accountItem,
                                                              i
                                                            ) => (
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
                                                            )
                                                          )}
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
                                                    `${
                                                      item.item_quantity || "0"
                                                    }`
                                                  )}
                                                </td>
                                                <td className="px-4 py-2">
                                                  {isEditing ? (
                                                    <Input
                                                      type="number"
                                                      value={
                                                        item.item_unit_cost
                                                      }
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
                  )
                )}
              </tbody>
              <tbody>
                <tr className="text-right">
                  <td colSpan={3} className="p-4 text-xl">
                    <span className="flex gap-4 justify-end text-black">
                      <span className="font-bold">
                        Tender Price Total:
                      </span>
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
            <div className="flex justify-center">
              <div className={`${styles.td}`}>
                {activatedPricingSchedule?.data?.edit_md ? (
                  <span className="flex font-bold text-green-700 justify-end">
                    Approved
                  </span>
                ) : (
                  <span className="flex gap-20 justify-center">
                    <button
                      className={`${styles.primary_button} !bg-green-700 hover:bg-green-600`}
                      onClick={() =>
                        handleDecisionMaking(
                          true,
                          activatedPricingSchedule?.data?._id
                        )
                      }
                    >
                      <IoMdCheckmark size={18} />
                      {"Approve"}
                    </button>
                    <button
                      className={`${styles.primary_button} !bg-red-700 hover:bg-reed-600`}
                      onClick={() =>
                        handleDecisionMaking(
                          false,
                          activatedPricingSchedule?.data?._id
                        )
                      }
                    >
                      <TiCancel size={18} />
                      {"Return"}
                    </button>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MDApprovals;
