import React, { useEffect, useState } from "react";
import {
  usePricingScheduleListQuery,
  useFetchActivatedPricingScheduleListByProjectIdQuery,
  useUpdateItemsForEstimateScheduleMutation,
  useSubmitEstimatePricingScheduleMutation,
} from "../../redux/features/finance/pricing_estimate_schedule";
import { formatNumber, transformData } from "../../utils/helperFunction";
import { useParams } from "react-router-dom";
import { styles } from "../../styles";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { MdOutlineModeEditOutline, MdPublish } from "react-icons/md";
import { Input, Select } from "antd";
import Swal from "sweetalert2";
import { IoMdCheckmark } from "react-icons/io";
import { TiCancel } from "react-icons/ti";
import { PiExportBold } from "react-icons/pi";
const { Option } = Select;

function calculateTotal(details) {
  return details.reduce((sum, item) => sum + item.total, 0);
}

const MDApprovals2 = () => {
  const { id: project_id } = useParams();
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [selectedSubItemId, setSelectedSubItemId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [tableData, setTableData] = useState<any>([]);
  const [estimate_schedule_id, setEstimate_schedule_id] = useState("");
  const [price_schedule_id, setPrice_schedule_id] = useState("");

  console.log(tableData);

  // console.log(transformData(tableData));

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(-1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const { data } = usePricingScheduleListQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
  });

  const { data: activatedPricingSchedule, refetch } =
    useFetchActivatedPricingScheduleListByProjectIdQuery({ project_id });

  const [saveData, { data: savedData, isSuccess: saved, error: savingError }] =
    useUpdateItemsForEstimateScheduleMutation();

  const [
    submitEstimatePricingSchedule,
    { data: submittedData, isSuccess: submitted, error: submittingError },
  ] = useSubmitEstimatePricingScheduleMutation();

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
    setTableData(updatedData);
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

  const handleSubmitClick = async () => {
    // setEstimateItemId(estimate_item_id);
    const result = await Swal.fire({
      title: "Confirm",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await submitEstimatePricingSchedule({
        project_schedule_id: activatedPricingSchedule?.data?._id,
      });
    }
  };

  useEffect(() => {
    if (submitted) {
      const message = `${submittedData?.message}` || "Completed";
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
    if (submittingError) {
      if ("data" in submittingError) {
        const errorData = submittingError as any;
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
  }, [submitted, submittingError]);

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

      // await makeDecision({
      //   valid: validate,
      //   estimate_item_id,
      //   notes: note,
      // });
    }
  };

  return (
    <>
      <div className="bg-gray-100 min-h-screen p-6 flex flex-col items-center">
        <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-3xl">
          <h1 className="text-2xl font-semibold text-gray-700 mb-6 text-center">
            Activated Pricing Schedules
          </h1>
          <div className="mb-2 flex gap-4 justify-end">
            <button
              className={`${styles.primary_button} !bg-gray-800`}
              // onClick={() => exportData("employees/export", "Employee_list")}
            >
              <PiExportBold size={15} />
              <span className="ml-2 max-md:hidden font-medium">
                Export Summary
              </span>
            </button>

            <button
              className={`${styles.primary_button} !bg-gray-800`}
              // onClick={() => exportData("employees/export", "Employee_list")}
            >
              <PiExportBold size={15} />
              <span className="ml-2 max-md:hidden font-medium">
                Export Break Down
              </span>
            </button>
          </div>
          <table className="w-full table-auto">
            <thead>
              <tr>
                <th className="text-left py-2 px-4 bg-gray-200">
                  Pricing Schedules
                </th>
                <th className="text-left py-2 px-4 bg-gray-200">
                  {/* Price */}
                </th>
              </tr>
            </thead>
            <tbody>
              {activatedPricingSchedule?.data?.price_schedules?.map((item) => (
                <React.Fragment key={item.price_schedule_id}>
                  {/* Main Row */}
                  <tr
                    className="cursor-pointer"
                    onClick={() => handleItemClick(item.price_schedule_id)}
                  >
                    <td className="py-2 px-4 border-b bg-gray-50 font-semibold text-gray-700">
                      {item.price_schedule_description}
                    </td>
                    <td className="py-2 px-4 border-b bg-gray-50">
                      {/* ${formatNumber("0.00")} */}
                    </td>
                  </tr>

                  {/* Details Row */}
                  {selectedItemId === item.price_schedule_id && (
                    <React.Fragment key={item._id}>
                      {item?.estimate_schedules?.map((subItem) => (
                        <React.Fragment key={subItem?.estimate_schedule_id}>
                          <tr
                            className="cursor-pointer"
                            onClick={() =>
                              handleSubItemClick(
                                subItem.estimate_schedule_id,
                                subItem?.items
                              )
                            }
                          >
                            <td
                              colSpan={2}
                              className="py-2 px-4 bg-gray-100 border-b"
                            >
                              <span className="flex justify-between">
                                {subItem?.estimate_schedule_description}
                                <span>
                                  $
                                  {formatNumber(
                                    calculateTotal(subItem?.items) || "0.00"
                                  )}
                                </span>
                              </span>
                            </td>
                          </tr>

                          {selectedSubItemId ==
                            subItem?.estimate_schedule_id && (
                            <tr key={subItem?.estimate_schedule_id}>
                              <td
                                colSpan={2}
                                className="py-2 px-4 bg-gray-100 border-b "
                              >
                                <section className="flex items-center justify-between mb-2">
                                  <div className=""></div>
                                  <div className="flex gap-0.5">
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
                                        <th className={`${styles.wide_tb_th}`}>
                                          Description
                                        </th>
                                        <th className={`${styles.th}`}>Qty</th>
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
                                                } // Update search term on search input
                                                filterOption={
                                                  (input, option) =>
                                                    (option?.label as string)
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
                                                        value={
                                                          accountItem.description +
                                                          "-" +
                                                          accountItem.naturalCode +
                                                          "-" +
                                                          accountItem._id
                                                        }
                                                        label={`${accountItem.naturalCode} - ${accountItem.description}`}
                                                        title={`${accountItem.description}`}
                                                      >
                                                        {
                                                          accountItem.description
                                                        }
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
          </table>
          <br />
          <table className="hidden w-full table-auto">
            <thead>
              <tr>
                <th className="text-left py-2 px-4 bg-gray-200">
                  Pricing Schedules
                </th>
                <th className="text-left py-2 px-4 bg-gray-200">Price</th>
              </tr>
            </thead>
            <tbody>
              {data?.data?.map((item) => (
                <React.Fragment key={item._id}>
                  {/* Main Row */}
                  <tr
                    className="cursor-pointer"
                    onClick={() => handleItemClick(item._id)}
                  >
                    <td className="py-2 px-4 border-b bg-gray-50">
                      {item.description}
                    </td>
                    <td className="py-2 px-4 border-b bg-gray-50">
                      ${formatNumber("0.00")}
                    </td>
                  </tr>

                  {/* Details Row */}
                  {selectedItemId === item._id && (
                    <tr>
                      <td colSpan={2} className="py-2 px-4 bg-gray-100">
                        <h2 className="text-lg font-semibold text-gray-700 mb-2">
                          Details
                        </h2>
                        <ul className="space-y-2">
                          {Object.entries(item).map(([key, value], index) => (
                            <li
                              key={key}
                              className="flex justify-between border-b border-gray-200 pb-2"
                            >
                              <span className="text-gray-600">
                                {index + 1}. {key}
                              </span>
                              <span className="text-gray-800">
                                {value?.toString()}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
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
    </>
  );
};

export default MDApprovals2;
