import { useFormik } from "formik";
import * as Yup from "yup";
import { Input, Select, DatePicker } from "antd";
import { useEffect } from "react";
import Swal from "sweetalert2";
import { PageTitle } from "../../utils/PageTitle";
import { useParams } from "react-router-dom";
import { useEditPurchaseRequestMutation } from "../../redux/features/catalog/requisitons";
import { useProjectsListQuery } from "../../redux/features/finance/projects";
import { useFetchStockItemsQuery } from "../../redux/features/inventory/stock";
import { PlusCircleOutlined, DeleteOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { styles } from "@/styles";
import { useUserListQuery } from "@/redux/features/users/userApi";

const { Option } = Select;
const { TextArea } = Input;

const schema = Yup.object().shape({
  items: Yup.array()
    .of(
      Yup.object().shape({
        parent_cost_item: Yup.string().required("Item is required."),
        quantity: Yup.number()
          .min(1, "Quantity must be at least 1")
          .required("Quantity is required."),
      })
    )
    .min(1, "At least one item must be added."),
  due_date: Yup.date()
    .required("Expected date is required")
    .min(new Date(), "Due date cannot be in the past."),
  work_front: Yup.string().required(
    "Please select the project associated with this purchase request."
  ),
  doc: Yup.mixed()
    .optional()
    .test(
      "fileFormat",
      "Unsupported format. Use PDF, JPG, or PNG.",
      (value: any) => {
        if (!value) return true;
        return (
          value &&
          ["application/pdf", "image/jpeg", "image/png"].includes(value.type)
        );
      }
    ),
  approvers: Yup.array()
    .of(Yup.string().required("Invalid approver"))
    .min(1, "At least one approval manager is required")
    .required("Approvers field is required"),
});

const EditOrderRequest = ({ setOpen, itemData }: any) => {
  PageTitle("Edit Order Request");
  const { id: project_id } = useParams();

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const { data: userListData } = useUserListQuery({
    page: 1,
    searchTerm: "",
    sortField: "ref_staff",
    sortOrder: "desc",
  });

  const { data: stockInventoryData, refetch } = useFetchStockItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    project_id: "",
  });

  const { data: projectsData } = useProjectsListQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
  });

  const [editRequest, { data, isSuccess, isLoading, error }] =
    useEditPurchaseRequestMutation();

  const formik = useFormik({
    initialValues: {
      items: itemData?.items?.map((item: any) => ({
        quantity: item.quantity || "",
        parent_cost_item: item?.product_id?._id || "",
      })) || [{ quantity: "", parent_cost_item: "" }],
      reason: itemData?.description || "",
      work_front: itemData?.project_id?._id || project_id || "",
      priority_level: itemData?.priority || "Normal",
      doc: "", // File input cannot be pre-filled
      due_date: itemData?.due_date
        ? dayjs(itemData.due_date).format("YYYY-MM-DD")
        : "",
      approvers: itemData?.approvers?.map((approver) => approver._id) || [],
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const payload = new FormData();
      payload.append("items", JSON.stringify(values.items));
      payload.append("due_date", values.due_date);
      payload.append("description", values.reason);
      payload.append("project_id", values.work_front);
      payload.append("priority", values.priority_level);
      payload.append("type", itemData?.type || "Inventory");
      payload.append("approvers", JSON.stringify(values.approvers));
      // payload.append("currency", "GHS");

      if (values.doc) {
        payload.append("files", values.doc);
      }

      Swal.fire({
        title: "Update Purchase Request?",
        text: "This action will save the changes to the request. Are you sure?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#1677ff",
        cancelButtonColor: "#ff4d4f",
        confirmButtonText: "Yes, update it!",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await editRequest({ payload, id: itemData?._id });
        }
      });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      Swal.fire({
        title: "Success!",
        text: data?.message || "Request updated successfully.",
        icon: "success",
        timer: 3000,
        confirmButtonColor: "#1677ff",
      }).then(() => {
        setOpen(false);
        refetch();
        // Optional: window.location.reload();
      });
    }
    if (error) {
      const errorData = error as any;
      Swal.fire({
        title: "Update Failed",
        text: errorData?.data?.error || "An unexpected error occurred.",
        icon: "error",
        confirmButtonColor: "#1677ff",
      });
    }
  }, [isSuccess, error, data, setOpen, refetch]);

  const { errors, touched, values, setFieldValue, handleSubmit, handleChange } =
    formik;

  const labelStyles = "block text-sm font-medium text-gray-700 mb-1";
  const errorMsgStyles = "text-red-500 text-xs mt-1";

  return (
    <div
      className="fixed inset-0 z-[1001] flex justify-end bg-black bg-opacity-60"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-4xl h-full bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            Edit Purchase Request
          </h2>
          <button
            onClick={() => setOpen(false)}
            className="text-gray-500 hover:text-gray-800 text-2xl"
          >
            ×
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <section className="bg-white rounded-md shadow-sm p-5 border-l-4 border-blue-500">
              <div className="grid grid-cols-1">
                <div>
                  <label htmlFor="work_front" className={labelStyles}>
                    Project/Work Front <span className="text-red-500">*</span>
                  </label>
                  <Select
                    id="work_front"
                    showSearch
                    value={values.work_front || undefined}
                    onChange={(value) => setFieldValue("work_front", value)}
                    className="w-full"
                    placeholder="Select the project"
                    optionFilterProp="children"
                  >
                    {projectsData?.data?.map((item: any) => (
                      <Option
                        key={item._id}
                        value={item._id}
                        hidden={item.project_code === "JPROJ-001"}
                      >
                        {`${item.description} - ${item.project_code}`}
                      </Option>
                    ))}
                  </Select>
                  {errors.work_front && touched.work_front && (
                    <span className={errorMsgStyles}>
                      {errors.work_front as string}
                    </span>
                  )}
                </div>
              </div>
            </section>

            <section className="bg-white rounded-md shadow-sm p-5 border-l-4 border-green-500">
              <h3 className="text-md font-semibold text-gray-700 mb-4">
                Order Items
              </h3>
              <div className="space-y-4">
                {values.items.map((item, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 rounded-md p-4 border border-gray-200 relative"
                  >
                    <span className="absolute -top-2 -left-2 bg-green-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                      {index + 1}
                    </span>
                    {values.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newItems = values.items.filter(
                            (_, i) => i !== index
                          );
                          setFieldValue("items", newItems);
                        }}
                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
                        title="Remove this item"
                      >
                        <DeleteOutlined style={{ fontSize: "16px" }} />
                      </button>
                    )}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className={labelStyles}>
                          Item <span className="text-red-500">*</span>
                        </label>
                        <Select
                          showSearch
                          filterOption={(input, option: any) =>
                            option.label
                              .toLowerCase()
                              .includes(input.toLowerCase())
                          }
                          optionFilterProp="label"
                          value={item.parent_cost_item || undefined}
                          onChange={(value) =>
                            setFieldValue(
                              `items[${index}].parent_cost_item`,
                              value
                            )
                          }
                          options={stockInventoryData?.data
                            .filter(
                              (stockItem) =>
                                !values.items
                                  .map((i) => i.parent_cost_item)
                                  .includes(stockItem._id) ||
                                item.parent_cost_item === stockItem._id
                            )
                            .map((stockItem) => ({
                              label: `${stockItem.pat_number && `(${stockItem.pat_number}) **` } ${stockItem.description}**(${stockItem.code})`,
                              value: stockItem._id,
                            }))}
                          placeholder="Select an item"
                          className="w-full"
                          getPopupContainer={(trigger) => trigger.parentElement}
                        />
                        {touched.items?.[index]?.parent_cost_item &&
                          errors.items?.[index]?.parent_cost_item && (
                            <span className={errorMsgStyles}>
                              {errors.items[index].parent_cost_item}
                            </span>
                          )}
                      </div>
                      <div>
                        <label className={labelStyles}>
                          Quantity <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="number"
                          name={`items[${index}].quantity`}
                          value={item.quantity}
                          onChange={handleChange}
                          placeholder="e.g., 10"
                        />
                        {touched.items?.[index]?.quantity &&
                          errors.items?.[index]?.quantity && (
                            <span className={errorMsgStyles}>
                              {errors.items[index].quantity}
                            </span>
                          )}
                      </div>
                    </div>
                  </div>
                ))}
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setFieldValue("items", [
                        ...values.items,
                        { quantity: "", parent_cost_item: "" },
                      ])
                    }
                    className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                  >
                    <PlusCircleOutlined /> Add Another Item
                  </button>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-md shadow-sm p-5 border-l-4 border-purple-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <label htmlFor="due_date" className={labelStyles}>
                    Expected Date <span className="text-red-500">*</span>
                  </label>
                  <DatePicker
                    id="due_date"
                    className="w-full"
                    value={values.due_date ? dayjs(values.due_date) : null}
                    onChange={(date, dateString) =>
                      setFieldValue("due_date", dateString)
                    }
                    disabledDate={(current) =>
                      current && current < dayjs().endOf("day")
                    }
                    getPopupContainer={(trigger) => trigger.parentElement}
                  />
                  {errors.due_date && touched.due_date && (
                    <span className={errorMsgStyles}>
                      {errors.due_date as string}
                    </span>
                  )}
                </div>
                <div>
                  <label htmlFor="priority_level" className={labelStyles}>
                    Priority Level
                  </label>
                  <Select
                    id="priority_level"
                    value={values.priority_level}
                    onChange={(value) => setFieldValue("priority_level", value)}
                    className="w-full"
                    getPopupContainer={(trigger) => trigger.parentElement}
                  >
                    <Option value="Normal">Normal</Option>
                    <Option value="Urgent">Urgent</Option>
                    <Option value="Critical">Critical</Option>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="reason" className={labelStyles}>
                    Reason / Justification
                  </label>
                  <TextArea
                    id="reason"
                    name="reason"
                    value={values.reason}
                    onChange={handleChange}
                    placeholder="Provide a brief justification for this request"
                    rows={3}
                  />
                </div>
                <div>
                  <label htmlFor="doc" className={labelStyles}>
                    Supporting Document
                  </label>
                  <Input
                    type="file"
                    id="doc"
                    name="doc"
                    onChange={(event: any) =>
                      setFieldValue("doc", event.currentTarget.files[0])
                    }
                    accept=".pdf, .jpg, .jpeg, .png"
                    className="pt-1"
                  />
                  {errors.doc && touched.doc && (
                    <span className={errorMsgStyles}>
                      {errors.doc as string}
                    </span>
                  )}
                </div>
                <div>
                  <label htmlFor="work_front" className={labelStyles}>
                    Approval Manager(s) <span className="text-red-500">*</span>
                  </label>
                  <Select
                    id="work_front"
                    mode="multiple"
                    showSearch
                    value={values.approvers}
                    onChange={(value) => setFieldValue("approvers", value)}
                    className="w-full"
                    placeholder="Select the approval manager(s)"
                    optionFilterProp="children"
                  >
                    {userListData?.data &&
                      userListData?.data?.map((user: any) => (
                        <Option
                          key={user._id}
                          value={user._id}
                          hidden={user.firstname?.toLowerCase() === "calculus"}
                        >
                          {`${user.firstname} ${user.lastname}`}{" "}
                          {user.ref_staff &&
                          Object.keys(user.ref_staff).length > 0 &&
                          user.ref_staff.entity_id?.name ? (
                            <>
                              • {user.ref_staff.entity_id.name}
                              {user.ref_staff.is_head && (
                                <span className="ml-1 text-green-600 font-medium text-xs">
                                  (HOD)
                                </span>
                              )}
                            </>
                          ) : null}
                        </Option>
                      ))}
                  </Select>
                  {errors.approvers && touched.approvers && (
                    <span className={errorMsgStyles}>
                      {errors.approvers as any}
                    </span>
                  )}
                </div>
              </div>
            </section>
          </form>
        </main>

        <footer className="p-4 bg-white border-t border-gray-200 flex justify-end items-center">
          <button
            type="button"
            className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 mr-3"
            onClick={() => setOpen(false)}
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={() => handleSubmit()}
            className={`${styles.small_btn} `}
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Saving...
              </div>
            ) : (
              "Save Changes"
            )}
          </button>
        </footer>
      </div>
    </div>
  );
};

export default EditOrderRequest;
// import { styles } from "../../styles";
// import { useFormik } from "formik";
// import * as Yup from "yup";
// import { Input } from "antd";
// import { Select } from "antd";
// const { Option } = Select;
// import { useFetchStockItemsQuery } from "../../redux/features/inventory/stock";
// import { useEffect, useState } from "react";
// import Swal from "sweetalert2";
// import { PageTitle } from "../../utils/PageTitle";
// import { useParams } from "react-router-dom";
// import { useProjectsListQuery } from "../../redux/features/finance/projects";
// import TextArea from "antd/es/input/TextArea";
// import { useEditPurchaseRequestMutation } from "../../redux/features/catalog/requisitons";

// const schema = Yup.object().shape({
//   type: Yup.string().required("PO type is required."),

//   items: Yup.array()
//     .of(
//       Yup.object().shape({
//         parent_cost_item: Yup.string().required("Item is required."),
//         quantity: Yup.number()
//           .min(1, "Quantity must be greater than or equal to 1")
//           .required("Quantity is required."),
//       })
//     )
//     .min(1, "At least one item must be added."),
//   due_date: Yup.date().required("Expected date is required"),
//   work_front: Yup.string().required(
//     "Please select the project associated with this purchase request."
//   ),

//   doc: Yup.mixed()
//     .optional()
//     .test(
//       "fileFormat",
//       "Unsupported file format. Please select a .pdf, .jpg, or .png file",
//       (value: any) => {
//         if (!value) return true;
//         return (
//           value &&
//           ["application/pdf", "image/jpeg", "image/png"].includes(value.type)
//         );
//       }
//     ),
// });

// const EditOrderRequest = ({ setOpen, itemData }: any) => {
//   PageTitle("Edit Order Request");
//   const { id: project_id } = useParams();

//   // console.log("itemdData", itemData);

//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [calculatedPrice, setCalculatedPrice] = useState("");
//   const [calculatedUnitPrice, setCalculatedUnitPrice] = useState("");
//   const [unitOfmeasure, setUnitOfMeasure] = useState("");

//   const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
//     if (e.target === e.currentTarget) {
//       setOpen(false);
//     }
//   };

//   const { data: stockInventoryData, refetch } = useFetchStockItemsQuery({
//     page: 1,
//     limit: -1,
//     searchTerm: "",
//     project_id: "",
//   });

//   const { data: projectsData } = useProjectsListQuery({
//     page: 1,
//     limit: -1,
//     searchTerm: "",
//     sortField: "createdAt",
//     sortOrder: "desc",
//   });

//   const [editRequest, { data, isSuccess, isLoading, error }] =
//   useEditPurchaseRequestMutation();

//   const formik = useFormik({
//     initialValues: {
//       type: itemData?.type || "Inventory",
//       items: itemData?.items?.map((item: any) => ({
//         quantity: item.quantity || "",
//         parent_cost_item: item?.product_id?._id || "",
//         projected_price: item.projected_price || "",
//       })) || [{ quantity: "", parent_cost_item: "", projected_price: "" }],
//       reason: itemData?.description || "",
//       parent_cost_item: "", // Not used directly in your form
//       average_price: itemData?.average_price || calculatedUnitPrice || "",
//       unit_of_measure: itemData?.unit_of_measure || "",
//       work_front: itemData?.project_id?._id || "",
//       priority_level: itemData?.priority || "Normal",
//       doc: "", // File input cannot be pre-filled — leave blank
//       quantity: itemData?.items?.[0]?.quantity || 1,
//       projected_price:
//         itemData?.items?.[0]?.projected_price?.toString() ||
//         calculatedPrice ||
//         "",
//       project_id: project_id,
//       due_date: itemData?.due_date?.substring(0, 10) || "",
//     },

//     validationSchema: schema,
//     onSubmit: async (values) => {
//       const payload = {
//         // items: [
//         //   {
//         //     quantity: values.quantity,
//         //     parent_cost_item: values.parent_cost_item,
//         //     projected_price: Number(values.average_price),
//         //   },
//         // ],
//         id: itemData?._id,
//         items: values.items,
//         type: values.type,
//         due_date: values.due_date,
//         description: values.reason,
//         project_id: values.work_front,
//         priority: values.priority_level,
//         doc: values.doc,

//         currency: "GHS",
//       };
//       Swal.fire({
//         title: "Submit Purchase Request?",
//         text: "You are about to request order item(s). This action cannot be undone.",
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonColor: "#0000ee",
//         cancelButtonColor: "#d33",
//         confirmButtonText: "Yes, submit the request",
//         cancelButtonText: "Cancel",
//       }).then(async (result) => {
//         if (result.isConfirmed) {
//           await editRequest(payload);
//         }
//       });
//     },
//   });

//   useEffect(() => {
//     if (isSuccess) {
//       const message = `${data?.message}` || "Completed";
//       Swal.fire({
//         title: message,
//         icon: "success",
//         timer: 5000,
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       }).then((result) => {
//         if (result.isConfirmed || result.isDismissed) {
//           setOpen(false);
//           refetch();
//           window.location.reload();
//         }
//       });
//     }
//     if (error) {
//       if ("data" in error) {
//         const errorData = error as any;
//         Swal.fire({
//           title: "Oops...",
//           text: errorData?.data?.error || "Something went wrong!",
//           icon: "error",
//           // timer: 5000,
//           confirmButtonColor: "#727cf5",
//           showConfirmButton: true,
//         });
//       }
//     }
//   }, [isSuccess, error]);

//   const {
//     errors,
//     touched,
//     values,
//     setValues,
//     setFieldValue,
//     handleChange,
//     handleSubmit,
//   } = formik;

//   useEffect(() => {
//     const { type, quantity } = formik.values;

//     if (selectedProduct) {
//       setCalculatedUnitPrice(selectedProduct.average_price);
//       setUnitOfMeasure(selectedProduct.unit_of_measure);
//     } else {
//       setCalculatedUnitPrice("");
//       setUnitOfMeasure("");
//     }

//     // Calculate the projected price based on the type and quantity
//     if (type === "Inventory" && selectedProduct?.average_price && quantity) {
//       const newPrice = selectedProduct.average_price * quantity;
//       setCalculatedPrice(newPrice.toFixed(2));
//     } else {
//       setCalculatedPrice(""); // Reset if no calculation needed
//     }
//   }, [
//     formik.values.type,
//     formik.values.quantity,
//     selectedProduct?.average_price,
//     selectedProduct,
//   ]);

//   // Update `projected_price` dynamically in Formik
//   useEffect(() => {
//     formik.setFieldValue("projected_price", calculatedPrice);
//     formik.setFieldValue("average_price", calculatedUnitPrice);
//     formik.setFieldValue("unit_of_measure", unitOfmeasure);
//   }, [calculatedPrice, calculatedUnitPrice, selectedProduct]);

//   return (
//     <div
//       className="fixed inset-0 z-[1001] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
//       onClick={handleClose}
//     >
//       <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[70%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
//         <div className="p-4">
//           <div className="flex items-center justify-center fade-in">
//             <img src="/images/jodi-logo.png" alt="" />
//           </div>
//           <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
//             Edit Order Request
//           </h1>
//           <br />
//           <form className="space-y-4" onSubmit={handleSubmit}>
//             <section className="flex justify-between">
//               <div className="w-full">
//                 <label htmlFor="type" className={`${styles.label}`}>
//                   Project/Work Front <span className="text-[red]">*</span>
//                 </label>
//                 <Select
//                   id="work_front"
//                   showSearch
//                   value={values.work_front}
//                   onChange={(value) => {
//                     setValues((prev) => ({
//                       ...prev,
//                       work_front: value,
//                     }));
//                   }}
//                   className="w-full"
//                   placeholder="Select the project or work front"
//                   optionFilterProp="children"
//                   getPopupContainer={(trigger) => trigger.parentElement}
//                 >
//                   <Option value="" label="choose">
//                     - - - -
//                   </Option>
//                   {projectsData?.data &&
//                     projectsData?.data.map((item: any, i: number) => (
//                       <Option
//                         key={i}
//                         value={item?._id}
//                         label={`${item.description} - ${item.code}`}
//                         className={`${
//                           item.project_code == "JPROJ-001" && "!hiddens"
//                         }`}
//                       >
//                         {item.project_code == "JPROJ-001"
//                           ? "Global Inventory"
//                           : `${item.description} - ${item.project_code}`}
//                       </Option>
//                     ))}
//                 </Select>
//                 {errors.work_front && touched.work_front && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.work_front as string}
//                   </span>
//                 )}
//               </div>
//             </section>
//             <section className="">
//               {formik.values.items.map((item, index) => {
//                 // Get selected IDs to exclude them from the next dropdown
//                 const selectedProductIds = formik.values.items
//                   .map((selectedItem) => selectedItem.parent_cost_item)
//                   .filter(Boolean); // Remove empty values

//                 return (
//                   <div key={index} className="flex gap-4 mb-2 w-full">
//                     {/* Select Order Item */}
//                     <div className="flex flex-col w-full">
//                       <label>
//                         Select Order Item <span className="text-[red]">*</span>
//                       </label>
//                       <Select
//                         showSearch
//                         filterOption={(input, option: any) =>
//                           option.label
//                             .toLowerCase()
//                             .includes(input.toLowerCase())
//                         }
//                         optionFilterProp="label"
//                         id={`items[${index}].parent_cost_item`}
//                         value={
//                           item.parent_cost_item
//                             ? stockInventoryData?.data.find(
//                                 (stockItem) =>
//                                   stockItem._id === item.parent_cost_item
//                               )?.description || ""
//                             : undefined
//                         }
//                         onChange={(value) => {
//                           formik.setFieldValue(
//                             `items[${index}].parent_cost_item`,
//                             value
//                           );
//                         }}
//                         options={stockInventoryData?.data
//                           .filter(
//                             (stockItem) =>
//                               !selectedProductIds.includes(stockItem._id)
//                           ) // Exclude selected items
//                           .map((stockItem) => ({
//                             label: `${
//                               stockItem.pat_number
//                                 ? `${stockItem.pat_number} - `
//                                 : ""
//                             }${stockItem.description} - ${stockItem.code}`,
//                             value: stockItem._id,
//                           }))}
//                         placeholder="Select an item"
//                         getPopupContainer={(trigger) => trigger.parentElement}
//                       />
//                       {formik.touched.items?.[index]?.parent_cost_item &&
//                         formik.errors.items?.[index]?.parent_cost_item && (
//                           <span className="text-red-500 text-sm">
//                             {formik.errors.items[index].parent_cost_item}
//                           </span>
//                         )}
//                     </div>

//                     {/* Quantity Input */}
//                     <div className="flex flex-col w-full">
//                       <label>Quantity</label>
//                       <Input
//                         type="number"
//                         name={`items[${index}].quantity`}
//                         value={item.quantity}
//                         onChange={formik.handleChange}
//                         placeholder="Quantity"
//                       />
//                       {formik.touched.items?.[index]?.quantity &&
//                         formik.errors.items?.[index]?.quantity && (
//                           <span className="text-red-500 text-sm">
//                             {formik.errors.items[index].quantity}
//                           </span>
//                         )}
//                     </div>

//                     {/* Add/Remove Buttons */}
//                     <div className="flex items-center gap-1 mt-4">
//                       <button
//                         type="button"
//                         className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
//                         hidden={index === 0}
//                         onClick={() =>
//                           formik.setFieldValue(
//                             "items",
//                             formik.values.items.filter((_, i) => i !== index)
//                           )
//                         }
//                       >
//                         -
//                       </button>
//                       <button
//                         type="button"
//                         className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
//                         onClick={() =>
//                           formik.setFieldValue("items", [
//                             ...formik.values.items,
//                             {
//                               quantity: "",
//                               parent_cost_item: "",
//                               projected_price: "",
//                             },
//                           ])
//                         }
//                       >
//                         +
//                       </button>
//                     </div>
//                   </div>
//                 );
//               })}
//             </section>

//             <section className="flex justify-between gap-6">
//               <div className="w-1/2">
//                 <label htmlFor="due_date" className={styles.label}>
//                   Due / Expected Date <span className="text-[red]">*</span>
//                 </label>
//                 <input
//                   type="date"
//                   id="due_date"
//                   className={`${styles.input} !py-[2px] !mt-0 text-[#6c757d] ${
//                     errors.due_date && touched.due_date && "border-red-500"
//                   }`}
//                   value={values.due_date}
//                   onChange={handleChange}
//                 />
//                 {errors.due_date && touched.due_date && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.due_date as string}
//                   </span>
//                 )}
//               </div>
//               <div className="w-1/2">
//                 <label htmlFor="Priority Level" className={`${styles.label}`}>
//                   Priority Level
//                 </label>
//                 <Select
//                   id="priority_level"
//                   showSearch
//                   value={values.priority_level}
//                   onChange={(value) => {
//                     setValues((prev) => ({
//                       ...prev,
//                       priority_level: value,
//                     }));
//                   }}
//                   className="w-full"
//                   placeholder="Select Priority Level"
//                   optionFilterProp="children"
//                 >
//                   {/* <Option value="" label="choose">
//                     - - - -
//                   </Option> */}
//                   <Option value="Normal" label="choose">
//                     Normal
//                   </Option>
//                   <Option value="Urgent" label="choose">
//                     Urgent
//                   </Option>
//                   <Option value="Critical" label="choose">
//                     Critical
//                   </Option>
//                 </Select>
//                 {errors.priority_level && touched.priority_level && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.priority_level as string}
//                   </span>
//                 )}
//               </div>
//             </section>
//             <section className="flex justify-between gap-6">
//               <div className="w-1/2">
//                 <label htmlFor="doc" className={`${styles.label}`}>
//                   Supporting Document (pdf/image)
//                 </label>
//                 <Input
//                   type="file"
//                   id="doc"
//                   // multiple
//                   name={values.doc}
//                   onChange={(event: any) => {
//                     setFieldValue("doc", event.currentTarget.files[0]);
//                   }}
//                   accept=".pdf, .jpg, .jpeg, .png"
//                 />
//                 {errors.doc && touched.doc && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.doc as string}
//                   </span>
//                 )}
//               </div>
//               <div className="w-1/2">
//                 <label htmlFor="reason" className={`${styles.label}`}>
//                   Reason/Justification
//                 </label>
//                 <TextArea
//                   id="reason"
//                   value={values.reason}
//                   onChange={handleChange}
//                   placeholder="Enter Reason"
//                 />
//                 {errors.reason && touched.reason && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.reason as string}
//                   </span>
//                 )}
//               </div>
//             </section>

//             <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
//               <button
//                 type="submit"
//                 className={`${styles.small_btn} `}
//                 disabled={isLoading}
//               >
//                 {isLoading ? "Please wait" : "Submit"}
//               </button>
//             </div>
//             <br />
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EditOrderRequest;
