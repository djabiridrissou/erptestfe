import { LiaPlusSquareSolid } from "react-icons/lia";
import { LuFlagTriangleLeft } from "react-icons/lu";
import { styles } from "../../styles";
import {
  calculateDaysLeft,
  capitalizeFirstLetter,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";
import { AiFillDelete } from "react-icons/ai";
import React, { useEffect, useState } from "react";
import { MdOutlineModeEditOutline } from "react-icons/md";
import { FaCheck } from "react-icons/fa";
import { TiCancel } from "react-icons/ti";
import { Input, Select } from "antd";
const { Option } = Select;
import { useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { RootState } from "../../redux/store";
import { useSelector } from "react-redux";
import { IoMdCheckmark } from "react-icons/io";
import {
  useMdDetailedDraftBudgetFetchByProjectIdQuery,
  useSaveCostItemDetailsMutation,
  useMakeDecisionMutation,
  useMdFinalizedBudgetMutation,
  useMdFinalBudgetFetchByEstimateIdQuery,
} from "../../redux/features/finance/projects";
import { useNaturalAccountSubSubItemsQuery } from "../../redux/features/accounts/chart_of_accounts";

function calculateTotal(details) {
  return details.reduce((sum, item) => sum + item.total, 0);
}

const DraftBudget = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(-1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("description");
  const [sortOrder, setSortOrder] = useState("asc");
  const { employee } = useSelector((state: RootState) => state.employee_auth);
  const { id } = useParams();

  const { data: accountSubSubItems } = useNaturalAccountSubSubItemsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
  });
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const [saveData, { data: savedData, isSuccess: saved, error: savingError }] =
    useSaveCostItemDetailsMutation();

  const [
    runFinal,
    { data: finalizedData, isSuccess: finalizedSuccess, error: finalError },
  ] = useMdFinalizedBudgetMutation();
  const [
    makeDecision,
    { data: decisionData, isSuccess: decisionMade, error: decisionError },
  ] = useMakeDecisionMutation();

  const { data: projectCostEstimate, refetch } =
    useMdDetailedDraftBudgetFetchByProjectIdQuery({
      id,
    });

  const { data: budgetData, refetch: refetchBudget } =
    useMdFinalBudgetFetchByEstimateIdQuery({
      estimate_id: projectCostEstimate?.estimate?._id,
    });

  console.log("data", budgetData?.data);

  const [isEditing, setIsEditing] = useState(false);
  const [tableData, setTableData] = useState<any>([]);
  const [selectedTitle, setSelectedTitle] = useState<any>([]);
  const [estimateItemId, setEstimateItemId] = useState("");

  const handleEditClick = () => setIsEditing(!isEditing);

  const handleInputChange = (index, field, value) => {
    const updatedData = [...tableData];
    updatedData[index] = { ...updatedData[index], [field]: value };
    setTableData(updatedData);
  };

  const handleAddClick = () => {
    const newRow = {
      description: "",
      account_sub_sub_item_id: "",
      quantity: "",
      unit_cost: "",
    };
    setTableData([...tableData, newRow]);
    setIsEditing(true);
  };

  const [expandedRow, setExpandedRow] = useState(null);

  // const handleRowClick = (index, details, item) => {
  //   setTableData(details);
  //   setSelectedTitle(item);
  //   setExpandedRow(expandedRow === index ? null : index);
  // };

  const handleRowClick = (estimate_item_id, id, details, title) => {
    console.log(estimate_item_id);
    setEstimateItemId(estimate_item_id);
    setTableData(details);
    setSelectedTitle(title);
    // Toggle expanded row based on the unique id
    setExpandedRow(expandedRow === id ? null : id);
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
        entity: employee?.entity?.designation,
        project_id: id,
        estimate_item_id: estimateItemId,
        items: [
          {
            title: selectedTitle,
            details: tableData,
          },
        ],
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
        estimate_item_id,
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

  const handleFinalBudgetRun = async (estimate_id: any) => {
    console.log(estimate_id);
    const result = await Swal.fire({
      title: "Finalize Budget?",
      text: "Are you sure you want to finalize this draft budget? This action will make it a final budget and cannot be undone.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, Finalize",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await runFinal({
        estimate_id,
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
          refetchBudget();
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

  //toggle feature for collapsing and expanding the table-wrapper div on click
  const [expandedIndex, setExpandedIndex] = useState(null);

  const handleToggle = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <>
      <main className="text-[#333] flex justify-evenly">
        <div className="w-2/3  bg-white p-2 mt-10">
          <section className="flex items-center justify-between mb-2">
            <h3 className="font-medium">Costings</h3>

            <h3 className="flex flex-col items-center">
              <span className="font-extrabold text-lg text-black">
                Grand Total
              </span>
              <span className="font-extrabold text-lg text-black">
                {projectCostEstimate?.subTotal
                  ? "$" + formatNumber(projectCostEstimate?.subTotal)
                  : "-"}
              </span>
            </h3>

            <div
              className="flex gap-4"
              hidden={user.type === "FINANCIAL CONTROLLER"}
            >
              <button
                className={`${styles.primary_button} !bg-green-700 hover:bg-green-600 font-bold disabled:!bg-green-100`}
                onClick={() =>
                  handleFinalBudgetRun(projectCostEstimate?.estimate?._id)
                }
                disabled={budgetData?.data}
              >
                {/* <MdPublish size={18} /> */}
                {"Finalize"}
              </button>
            </div>
          </section>
          <hr />

          {projectCostEstimate?.data?.map((item, index) => (
            <section key={index} className="mb-10">
              <div
                className="flex justify-between p-3 cursor-pointer bg-gray-100"
                onClick={() => handleToggle(index)}
              >
                <div className="flex gap-5">
                  <p className="text-lg">
                    <span className="text-[#000]"> Entity:</span>{" "}
                    {item?.entity?.name}
                  </p>
                  <p className="text-lg">
                    <span className="text-[#000]">Designation:</span>{" "}
                    {capitalizeFirstLetter(item?.entity?.designation) ||
                      capitalizeFirstLetter(item?.entity?.type) ||
                      "N/A"}
                  </p>
                </div>

                <div className="flex gap-4">
                  {/* <button
                    className={`${styles.primary_button} !bg-blue-700 hover:bg-blue-600`}
                    onClick={() => handleSubmitClick(item?.estimateItem?._id)}
                  >
                    <MdPublish size={18} />
                    {"Submit"}
                  </button> */}
                </div>
              </div>
              <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
                {expandedIndex === index && (
                  <table className={`${styles.table}`}>
                    <tbody>
                      {item?.estimateItem?.items?.map((subItem, index) => {
                        return (
                          <React.Fragment key={index}>
                            <tr
                              className="bg-gray-100 hover:bg-gray-100 cursor-pointer border-b-2 border-b-white"
                              onClick={() =>
                                handleRowClick(
                                  item?.estimateItem?._id,
                                  subItem._id,
                                  subItem?.details,
                                  subItem?.title
                                )
                              }
                            >
                              <td className="px-4 py-2">
                                <span className="flex gap-4">
                                  <span>{subItem?.num}</span>
                                  {!subItem?.details?.length ? (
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
                                  {capitalizeFirstLetter(subItem?.title)}
                                </span>
                              </td>
                              <td className="px-4 py-2">
                                <span className="flex items-center justify-end gap-4">
                                  <span className="font-bold">
                                    $
                                    {formatNumber(
                                      calculateTotal(subItem?.details)
                                    ) || "0.00"}
                                  </span>
                                </span>
                              </td>
                            </tr>

                            {/* Expanded Row */}
                            {expandedRow === subItem._id && (
                              <tr className="bg-white">
                                <td colSpan={3} className="p-4">
                                  <div className="bg-white p-4 border rounded shadow">
                                    {/* Content to show in the expanded row */}
                                    <div className="flex justify-between items-center">
                                      <h1 className="text-lg font-medium">
                                        {subItem.title}
                                      </h1>
                                      <span className="text-lg">
                                        <p className="font-medium">
                                          Total(Ex) $
                                          {formatNumber(
                                            calculateTotal(subItem?.details)
                                          ) || "0.00"}
                                        </p>
                                      </span>
                                    </div>
                                    <br />
                                    <br />
                                    {/* <EditableTable data={data}/> */}
                                    <section className="flex items-center justify-between mb-2">
                                      <div className="flex"></div>
                                      <div className="flex gap-0.5">
                                        <button
                                          className={`${styles.primary_button} !p-2 rounded-sm !bg-green-700 hover:bg-green-500`}
                                          onClick={handleAddClick}
                                        >
                                          <LiaPlusSquareSolid size={18} />
                                        </button>
                                        {
                                          <button
                                            className="!p-2 rounded-sm !bg-yellow-500 hover:bg-yellow-400"
                                            onClick={handleSaveClick}
                                          >
                                            Save
                                          </button>
                                        }
                                        <button
                                          className={`${styles.primary_button} !p-2 rounded-sm !bg-blue-500 hover:bg-blue-500`}
                                          onClick={handleEditClick}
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
                                            <th className={`${styles.th}`}>
                                              No
                                            </th>
                                            <th
                                              className={`${styles.wide_tb_th}`}
                                            >
                                              Description
                                            </th>
                                            <th
                                              className={`${styles.wide_tb_th}`}
                                            >
                                              Type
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
                                            {/* <th className={`${styles.th}`}></th> */}
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {tableData?.map((item, index) => (
                                            <tr
                                              key={index}
                                              className="bg-gray-50 hover:bg-gray-100 cursor-pointer border-b-2 border-b-gray-300"
                                            >
                                              <td className={`${styles.td}`}>
                                                <p className="flex items-center gap-2">
                                                  {item?.num}
                                                </p>
                                              </td>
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
                                                      item?.account_sub_sub_item_id
                                                    }
                                                    onChange={(value) =>
                                                      handleInputChange(
                                                        index,
                                                        "account_sub_sub_item_id",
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
                                                    {accountSubSubItems &&
                                                      accountSubSubItems?.data
                                                        ?.length > 0 &&
                                                      accountSubSubItems?.data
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
                                                          (accountItem, i) => (
                                                            <Option
                                                              key={i}
                                                              value={
                                                                accountItem.id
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
                                                          )
                                                        )}
                                                  </Select>
                                                ) : (
                                                  item.account_sub_sub_item_name
                                                )}
                                              </td>
                                              <td className="px-4 py-2">
                                                {isEditing ? (
                                                  <Select
                                                    showSearch
                                                    value={item.description}
                                                    onChange={(value) =>
                                                      handleInputChange(
                                                        index,
                                                        "description",
                                                        value
                                                      )
                                                    }
                                                    placeholder="Select an option"
                                                    className="w-full"
                                                    optionFilterProp="children" // Enables filtering based on option text
                                                  >
                                                    <Select.Option value="Material">
                                                      Material
                                                    </Select.Option>
                                                    <Select.Option value="Equipment">
                                                      Equipment
                                                    </Select.Option>
                                                    <Select.Option value="Subcontractor">
                                                      Subcontractor
                                                    </Select.Option>
                                                    <Select.Option value="Services">
                                                      Services
                                                    </Select.Option>
                                                    <Select.Option value="Project Management">
                                                      Project Management
                                                    </Select.Option>
                                                    <Select.Option value="Drafting">
                                                      Drafting
                                                    </Select.Option>
                                                    <Select.Option value="Site Construction Management">
                                                      Site Construction
                                                      Management
                                                    </Select.Option>
                                                    <Select.Option value="Shop Fabrication">
                                                      Shop Fabrication
                                                    </Select.Option>
                                                    <Select.Option value="Transport">
                                                      Transport
                                                    </Select.Option>
                                                    <Select.Option value="Mobilisation">
                                                      Mobilisation
                                                    </Select.Option>
                                                    <Select.Option value="Direct Site Labour">
                                                      Direct Site Labour
                                                    </Select.Option>
                                                  </Select>
                                                ) : (
                                                  item.description
                                                )}
                                              </td>
                                              <td className="px-4 py-2">
                                                {isEditing ? (
                                                  <Input
                                                    type="number"
                                                    value={item.quantity}
                                                    onChange={(e) =>
                                                      handleInputChange(
                                                        index,
                                                        "quantity",
                                                        e.target.value
                                                      )
                                                    }
                                                    className="w-full"
                                                  />
                                                ) : (
                                                  `${item.quantity || "0"}`
                                                )}
                                              </td>
                                              <td className="px-4 py-2">
                                                {isEditing ? (
                                                  <Input
                                                    type="number"
                                                    value={item.unit_cost}
                                                    onChange={(e) =>
                                                      handleInputChange(
                                                        index,
                                                        "unit_cost",
                                                        e.target.value
                                                      )
                                                    }
                                                    className="w-full"
                                                    prefix="$"
                                                  />
                                                ) : (
                                                  `$${
                                                    formatNumber(
                                                      item.unit_cost
                                                    ) || "0.00"
                                                  }`
                                                )}
                                              </td>
                                              <td className={`${styles.td}`}>
                                                $
                                                {formatNumber(item?.total) ||
                                                  "0.00"}
                                              </td>

                                              {/* <td className="px-4 py-2">
                                                <span className="flex items-center justify-end gap-3">
                                                  <span
                                                    className="border border-red-600 bg-[#f43f5e] text-[#fff] hover:text-[#6c757d] flex justify-center items-center p-[5px] hover:bg-red-700 transition-all duration-300 cursor-pointer"
                                                    title="Delete"
                                                  >
                                                    <AiFillDelete size={14} />
                                                  </span>
                                                </span>
                                              </td> */}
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
                        );
                      })}
                    </tbody>
                    <tbody>
                      <tr className="bg-gray-50 hover:bg-gray-100 cursor-pointer border-b-1 border-b-gray-100">
                        <td className={`${styles.td}`}>
                          <span className="flex flex-col items-center font-bold">
                            <p>Sub Total (Ex)</p>
                            <p className="font-extrabold">
                              $
                              {formatNumber(item?.estimateItem?.groupTotal) ||
                                0.0}
                            </p>
                          </span>
                        </td>
                        <td className={`${styles.td}`}>
                          {item?.estimateItem?.edit_md ? (
                            <span className="flex font-bold text-green-700 justify-end">
                              Approved
                            </span>
                          ) : (
                            <span
                              className="flex gap-20 justify-center"
                              // hidden={employee?.entity?.designation == "unit"}
                            >
                              <button
                                className={`${styles.primary_button} !bg-green-700 hover:bg-green-600`}
                                onClick={() =>
                                  handleDecisionMaking(
                                    true,
                                    item?.estimateItem?._id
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
                                    item?.estimateItem?._id
                                  )
                                }
                              >
                                <TiCancel size={18} />
                                {"Return"}
                              </button>
                            </span>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>
              {item?.estimateItem?.edit_unit && item?.estimateItem?.notes && (
                <div>Decision Note: {item?.estimateItem?.notes}</div>
              )}
            </section>
          ))}
        </div>
        {projectCostEstimate?.estimate &&
          projectCostEstimate?.estimate?.budget_ceiling && (
            <div className="w-1/4 mt-10 bg-white rounded-md p-2 space-y-4">
              <p className="text-amber-600 font-bold">
                {calculateDaysLeft(projectCostEstimate?.estimate?.submit_by)}
              </p>
              <p className="font-medium">
                <span className="font-bold"> Budget Ceiling: </span>$
                {formatNumber(projectCostEstimate?.estimate?.budget_ceiling) ||
                  "0.00"}
              </p>
              <p className="font-medium">
                <span className="font-bold">Submit By: </span>
                {formatDate2(projectCostEstimate?.estimate?.submit_by) || "-"}
              </p>
              <p className="font-medium">
                <span className="font-bold">Created At: </span>
                {formatDate2(projectCostEstimate?.estimate?.createdAt) || "-"}
              </p>
              <p className="font-medium">
                <span className="font-bold">Updated At: </span>
                {formatDate2(projectCostEstimate?.estimate?.updatedAt) || "-"}
              </p>
              <br />
              <br />
              <p className="font-medium">
                <span className="font-bold text-center underline">
                  Important Notes:{" "}
                </span>
                <br />
                {projectCostEstimate?.estimate?.notes || "-"}
              </p>
            </div>
          )}
      </main>
    </>
  );
};

export default DraftBudget;
