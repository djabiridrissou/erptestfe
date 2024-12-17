import { useFormik } from "formik";
import * as Yup from "yup";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { LuFlagTriangleLeft } from "react-icons/lu";
import { styles } from "../../../styles";
import {
  calculateDaysLeft,
  capitalizeFirstLetter,
  formatDate2,
  formatNumber,
} from "../../../utils/helperFunction";
import { AiFillDelete } from "react-icons/ai";
import React, { useEffect, useState } from "react";
import { MdOutlineModeEditOutline, MdPublish } from "react-icons/md";

import { Input, Select } from "antd";

import { IoSettings } from "react-icons/io5";
import SetBudgetEstimate from "../assignment_plan/SetEstimatePlan";
import CustomModal from "../../../utils/CustomModal";
import { useParams } from "react-router-dom";
import EditModal from "../../../utils/EditModal";
import EditBudgetEstimate from "../assignment_plan/SetEstimatePlan";
import Swal from "sweetalert2";
import {
  useCreateEstimateCostingItemMutation,
  useDeleteEstimateCostingItemMutation,
  useFetchBudgetEstimateByProjectIdQuery,
  usePublishEstimateCostingItemsMutation,
} from "../../../redux/features/finance/projects";

function calculateTotal(details) {
  return details.reduce((sum, item) => sum + item.total, 0);
}

const AssignmentPlanSettings = () => {
  const { id } = useParams();
  const [estimate, setEstimate] = useState(false);
  const [editEstimate, setEditEstimate] = useState(false);
  const [addItem, setAddItem] = useState(false);

  const [estimateData, setEstimateData] = useState([]);

  const [
    deleteEstimateItem,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useDeleteEstimateCostingItemMutation();

  const [
    publishEstimateItems,
    {
      data: publishedData,
      isLoading: publishing,
      isSuccess: published,
      error: publishingError,
    },
  ] = usePublishEstimateCostingItemsMutation();

  const { data: projectCostEstimate, refetch: refetchProjectCostEstimate } =
    useFetchBudgetEstimateByProjectIdQuery({
      id,
    });

  const [isEditing, setIsEditing] = useState(false);
  const [tableData, setTableData] = useState<any>([]);

  const handleEditClick = () => setIsEditing(!isEditing);
  const handleSaveClick = () => setIsEditing(false);

  const handleInputChange = (index, field, value) => {
    const updatedData = [...tableData];
    updatedData[index][field] = value;
    setTableData(updatedData);
  };

  const handleAddClick = () => {
    const newRow = { name: "", type: "", amount: "" };
    setTableData([...tableData, newRow]);
    setIsEditing(true);
  };

  const [expandedRow, setExpandedRow] = useState(null);

  const handleRowClick = (index, details) => {
    console.log(details);
    setTableData(details);
    setExpandedRow(expandedRow === index ? null : index); // Toggle expansion
  };

  const handleEditPopUp = () => {
    setEstimateData(projectCostEstimate?.data[0]);
    setEditEstimate(true);
  };

  const publishCostItems = async (bank: any) => {
    const result = await Swal.fire({
      title: "Publish Cost Estimate Item(s)",
      text: "Do you want to continue ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await publishEstimateItems({
        estimate_id: projectCostEstimate?.data[0]?._id,
      });
    }
  };

  useEffect(() => {
    if (published) {
      const message = `${publishedData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
    }
    if (publishingError) {
      if ("data" in publishingError) {
        const errorData = publishingError as any;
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
  }, [published, publishingError]);

  const handleDeleteButtonClick = async (item: any) => {
    const result = await Swal.fire({
      title: "Delete Cost Item",
      text: "Do you want to delete this Cost Item ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteEstimateItem({
        estimate_id: projectCostEstimate?.data[0]?._id,
        title: item?.title,
      });
      refetchProjectCostEstimate();
    }
  };

  useEffect(() => {
    if (isDeletingSuccess) {
      const message = `${deletedData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
    }
    if (deletionError) {
      if ("data" in deletionError) {
        const errorData = deletionError as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isDeletingSuccess, deletionError, deletedData]);

  return (
    <>
      {estimate && (
        <CustomModal
          open={estimate}
          setOpen={setEstimate}
          Component={SetBudgetEstimate}
          refetch={refetchProjectCostEstimate}
        />
      )}
      {editEstimate && (
        <EditModal
          open={editEstimate}
          setOpen={setEditEstimate}
          Component={EditBudgetEstimate}
          itemData={estimateData}
          refetch={refetchProjectCostEstimate}
        />
      )}

      {addItem && (
        <CustomModal
          open={addItem}
          setOpen={setAddItem}
          Component={AddEstimateItem}
          refetch={refetchProjectCostEstimate}
          data={projectCostEstimate?.data[0]}
        />
      )}
      <main className="text-[#333] flex justify-evenly">
        <div className="w-2/3  bg-white p-2 mt-10">
          <section className="flex items-center justify-between mb-2">
            <h3 className="font-medium">Costings</h3>
            <div className="flex gap-4">
              <button
                className={`${styles.primary_button} !bg-green-700 hover:bg-green-500`}
                onClick={() => setAddItem(true)}
                hidden={!projectCostEstimate?.data[0]}
              >
                <LiaPlusSquareSolid size={18} />
              </button>

              <button
                className={`${styles.primary_button} !bg-gray-700 hover:bg-gray-500`}
                onClick={
                  projectCostEstimate?.data[0]?.budget_ceiling
                    ? handleEditPopUp
                    : () => setEstimate(true)
                }
              >
                <IoSettings size={18} />
              </button>

              <button
                className={`${styles.primary_button} !bg-[#007bff] hover:bg-[#007bff] disabled:!bg-blue-300`}
                onClick={publishCostItems}
                hidden={!projectCostEstimate?.data[0]}
                disabled={projectCostEstimate?.data[0]?.published}
              >
                <MdPublish size={18} />
                {publishing ? "Publishing..." : "Publish"}
              </button>
            </div>
          </section>
          <hr />

          <section>
            <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
              <table className={`${styles.table}`}>
                <tbody>
                  {projectCostEstimate?.data[0]?.items?.map((item, index) => (
                    <React.Fragment key={index}>
                      <tr
                        className="bg-gray-50 hover:bg-gray-100 border-b-2 border-b-white"
                        // onClick={() => handleRowClick(index, item?.details)}
                      >
                        <td className="px-4 py-2">
                          <span className="flex gap-4">
                            <span>{index + 1}</span>
                            <span
                              className="border border-amber-400 bg-amber-400 text-gray-600 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-amber-500 transition-all duration-300 cursor-pointer"
                              title="This item is incomplete"
                            >
                              <LuFlagTriangleLeft />
                            </span>
                            {capitalizeFirstLetter(item?.title)}
                          </span>
                        </td>
                        <td className="px-4 py-2">
                          <span className="flex items-center justify-end gap-4">
                            {/* <span className="font-bold">
                              $
                              {formatNumber(calculateTotal(item?.details)) ||
                                "0.00"}
                            </span> */}
                            <button
                              className="border border-red-600 bg-[#f43f5e] text-[#fff] hover:text-[#6c757d] flex justify-center items-center p-[5px] hover:bg-red-700 transition-all duration-300 cursor-pointer disabled:bg-red-200 disabled:border-red-200 disabled:pointer-events-none disabled:cursor-default"
                              title="Delete"
                              onClick={() => handleDeleteButtonClick(item)}
                              disabled={projectCostEstimate?.data[0]?.published}
                            >
                              <AiFillDelete size={14} />
                            </button>
                          </span>
                        </td>
                      </tr>

                      {/* Expanded Row */}
                      {expandedRow === index && (
                        <tr className="bg-white">
                          <td colSpan={3} className="p-4">
                            <div className="bg-white p-4 border rounded shadow">
                              {/* Content to show in the expanded row */}
                              <div className="flex justify-between items-center">
                                <h1 className="text-lg font-medium">
                                  {item.title}
                                </h1>
                                <span className="text-lg">
                                  <p className="font-medium">
                                    Total(Ex) $
                                    {formatNumber(
                                      calculateTotal(item?.details)
                                    )}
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
                                  {isEditing && (
                                    <button
                                      className="!p-2 rounded-sm !bg-yellow-500 hover:bg-yellow-400"
                                      onClick={handleSaveClick}
                                    >
                                      Save
                                    </button>
                                  )}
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
                                      <th className={`${styles.th}`}>No</th>
                                      <th className={`${styles.wide_tb_th}`}>
                                        Description
                                      </th>
                                      <th className={`${styles.wide_tb_th}`}>
                                        Type
                                      </th>
                                      <th className={`${styles.th}`}>Qty</th>
                                      <th className={`${styles.th}`}>
                                        Unit Cost (Ex)
                                      </th>
                                      <th className={`${styles.th}`}>
                                        Total (Ex)
                                      </th>
                                      <th className={`${styles.th} hidden`}>
                                        Quote Total
                                      </th>
                                      <th className={`${styles.th}`}></th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {tableData.map((item, index) => (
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
                                            <Input
                                              value={item.description}
                                              onChange={(e) =>
                                                handleInputChange(
                                                  index,
                                                  "description",
                                                  e.target.value
                                                )
                                              }
                                              className="w-full"
                                            />
                                          ) : (
                                            item.description
                                          )}
                                        </td>
                                        <td className="px-4 py-2">
                                          {isEditing ? (
                                            <Select
                                              value={
                                                item.account_sub_sub_item_id
                                              }
                                              onChange={(value) =>
                                                handleInputChange(
                                                  index,
                                                  "account_sub_sub_item_id",
                                                  value
                                                )
                                              }
                                              className="w-full"
                                            >
                                              <Select.Option value="material">
                                                Material
                                              </Select.Option>
                                              <Select.Option value="labourer">
                                                Labour
                                              </Select.Option>
                                              <Select.Option value="equipment">
                                                Equipment
                                              </Select.Option>
                                              <Select.Option value="subcontractor">
                                                Subcontractor
                                              </Select.Option>
                                            </Select>
                                          ) : (
                                            item.account_sub_sub_item_id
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
                                                  " unit_cost",
                                                  e.target.value
                                                )
                                              }
                                              className="w-full"
                                              prefix="$"
                                            />
                                          ) : (
                                            `$${item.unit_cost || "0.00"}`
                                          )}
                                        </td>
                                        <td className={`${styles.td}`}>
                                          ${formatNumber(item?.total) || "0.00"}
                                        </td>
                                        <td className={`${styles.td} hidden`}>
                                          <span className="bg-blue-950 text-xs px-2 py-1 text-white rounded">
                                            $0.00
                                          </span>
                                        </td>

                                        <td className="px-4 py-2">
                                          <span className="flex items-center justify-end gap-3">
                                            <span
                                              className="border border-red-600 bg-[#f43f5e] text-[#fff] hover:text-[#6c757d] flex justify-center items-center p-[5px] hover:bg-red-700 transition-all duration-300 cursor-pointer"
                                              title="Delete"
                                            >
                                              <AiFillDelete size={14} />
                                            </span>
                                          </span>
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
                </tbody>
              </table>
            </div>
          </section>
        </div>
        {projectCostEstimate?.data &&
          projectCostEstimate?.data[0]?.budget_ceiling && (
            <div className="w-1/4 mt-10 bg-white rounded-md p-2 space-y-4">
              <p className="text-amber-600 font-bold">
                {calculateDaysLeft(projectCostEstimate?.estimate?.submit_by)}
              </p>
              <p className="font-medium">
                <span className="font-bold">Submit By: </span>
                {formatDate2(projectCostEstimate?.data[0]?.submit_by) || "-"}
              </p>
              <p className="font-medium">
                <span className="font-bold">Start Date: </span>
                {formatDate2(projectCostEstimate?.data[0]?.submit_by) || "-"}
              </p>
              <p className="font-medium">
                <span className="font-bold">End Date: </span>
                {formatDate2(projectCostEstimate?.data[0]?.submit_by) || "-"}
              </p>
              <p className="font-medium">
                <span className="font-bold">Created At: </span>
                {formatDate2(projectCostEstimate?.data[0]?.createdAt) || "-"}
              </p>
              <p className="font-medium">
                <span className="font-bold">Updated At: </span>
                {formatDate2(projectCostEstimate?.data[0]?.updatedAt) || "-"}
              </p>
              <br />
              <br />
              <p className="font-medium w-full">
                <span className="font-bold w-full text-center underline">
                  Important Notes:{" "}
                </span>
                <br />
                {projectCostEstimate?.data[0]?.notes || "-"}
              </p>
            </div>
          )}
      </main>
    </>
  );
};

const schema = Yup.object().shape({
  title: Yup.string().required("Title is required."),
});

const AddEstimateItem = ({ setOpen, refetch, data: itemData }: any) => {
  const [createCostingItem, { data, isSuccess, isLoading, error }] =
    useCreateEstimateCostingItemMutation();
  const formik = useFormik({
    initialValues: {
      title: "",
    },
    validationSchema: schema,
    onSubmit: async ({ title }) => {
      await createCostingItem({
        estimate_id: itemData?._id,
        title,
      });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
          setOpen(false);
        }
      });
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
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
  }, [isSuccess, error]);

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  return (
    <>
      <div className="fade-in">
        <div className="flex items-center justify-center fade-in">
          <img src="/images/jodi-logo.png" alt="" />
        </div>
        <h1 className="text-center text-lg text-[#000] font-medium my-3">
          Create Cost Item
        </h1>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="title" className={`${styles.label}`}>
              Title
            </label>
            <Input
              type="text"
              id="title"
              value={values.title}
              onChange={handleChange}
              className={`${styles.input}`}
              placeholder="Enter Title"
            />
            {errors.title && touched.title && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.title}
              </span>
            )}
          </div>

          <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
            <button
              type="submit"
              className={`${styles.small_btn} `}
              disabled={isLoading}
            >
              {isLoading ? "Please wait" : "Create"}
            </button>
          </div>
          <br />
        </form>
      </div>{" "}
    </>
  );
};

export default AssignmentPlanSettings;

// function EditableTable({ data }) {
//   const [isEditing, setIsEditing] = useState(false);
//   const [tableData, setTableData] = useState(data);

//   const handleEditClick = () => setIsEditing(!isEditing);
//   const handleSaveClick = () => setIsEditing(false);

//   const handleInputChange = (index, field, value) => {
//     const updatedData = [...tableData];
//     updatedData[index][field] = value;
//     setTableData(updatedData);
//   };

//   return (
//     <section className="flex items-center justify-between mb-2">
//       <div className="flex">
//         <div className="px-4 py-2 border flex items-center gap-1 cursor-pointer">
//           <span>
//             <FaCheck className="text-lg" />
//           </span>
//           Complete
//         </div>
//         <div className="px-4 py-2 border flex items-center gap-1 cursor-pointer bg-gray-200">
//           <span>
//             <LuFlagTriangleLeft className="text-lg" />
//           </span>
//           Not Completed
//         </div>
//         <div className="px-4 py-2 border flex items-center gap-1 cursor-pointer">
//           <span>
//             <TiCancel className="text-lg" />
//           </span>
//           Not Required
//         </div>
//       </div>
//       <div className="flex gap-0.5">
//         <button className="!p-2 rounded-sm !bg-green-700 hover:bg-green-500">
//           <LiaPlusSquareSolid size={18} />
//         </button>
//         {isEditing && (
//           <button
//             className="!p-2 rounded-sm !bg-yellow-500 hover:bg-yellow-400"
//             onClick={handleSaveClick}
//           >
//             Save
//           </button>
//         )}
//         <button
//           className="!p-2 rounded-sm !bg-blue-500 hover:bg-blue-400"
//           onClick={handleEditClick}
//         >
//           <MdOutlineModeEditOutline size={18} />
//         </button>
//       </div>

//       {/* Table */}
//       <table className="min-w-full text-sm mt-4">
//         <tbody>
//           {tableData.map((item, index) => (
//             <tr
//               key={index}
//               className="bg-gray-100 hover:bg-gray-100 cursor-pointer border-b-2 border-b-white"
//             >
//               {/* Static bullet column */}
//               <td className="px-4 py-2">•</td>

//               {/* Editable cells */}
//               <td className="px-4 py-2">
//                 {isEditing ? (
//                   <input
//                     type="text"
//                     value={item.name}
//                     onChange={(e) =>
//                       handleInputChange(index, "name", e.target.value)
//                     }
//                     className="border p-1 rounded w-full"
//                   />
//                 ) : (
//                   item.name
//                 )}
//               </td>

//               <td className="px-4 py-2">
//                 {isEditing ? (
//                   <select
//                     value={item.type}
//                     onChange={(e) =>
//                       handleInputChange(index, "type", e.target.value)
//                     }
//                     className="border p-1 rounded w-full"
//                   >
//                     <option value="preliminary">Preliminary</option>
//                     <option value="in-progress">In Progress</option>
//                     <option value="completed">Completed</option>
//                   </select>
//                 ) : (
//                   item.type
//                 )}
//               </td>

//               <td className="px-4 py-2">
//                 {isEditing ? (
//                   <input
//                     type="text"
//                     value={item.amount}
//                     onChange={(e) =>
//                       handleInputChange(index, "amount", e.target.value)
//                     }
//                     className="border p-1 rounded w-full"
//                   />
//                 ) : (
//                   `$${item.amount}`
//                 )}
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </section>
//   );
// }
