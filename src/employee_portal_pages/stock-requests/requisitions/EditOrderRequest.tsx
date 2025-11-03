import { useFormik } from "formik";
import * as Yup from "yup";
import { Input, Select, DatePicker } from "antd";
import { useEffect } from "react";
import Swal from "sweetalert2";
import { PageTitle } from "@/utils/PageTitle";
import { useProjectsListQuery } from "@/redux/features/employee-portal-api/projects";
import { PlusCircleOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  useFetchStockItemsQuery,
  useEditStockRequestMutation,
} from "@/redux/features/employee-portal-api/requisitons";

import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;

const schema = Yup.object().shape({
  title: Yup.string().required("Form title is required."),
  items: Yup.array()
    .of(
      Yup.object().shape({
        parent_cost_item: Yup.string().required("Item is required."),
        quantity: Yup.number()
          .min(1, "Quantity must be at least 1")
          .required("Quantity is required."),
        comment: Yup.string().optional(),
      })
    )
    .min(1, "At least one item must be added."),
  due_date: Yup.date()
    .required("Expected date is required")
    .min(
      new Date(new Date().setDate(new Date().getDate() - 1)),
      "Due date cannot be in the past."
    ), // allow today
  work_front: Yup.string().required(
    "Please select the project associated with this request."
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
});

const EditOrderRequest = ({ setOpen, itemData }: any) => {
  PageTitle("Edit Order Request");

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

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
    useEditStockRequestMutation();

  const formik = useFormik({
    initialValues: {
      title: itemData?.title || "",
      items: itemData?.items?.map((item: any) => ({
        quantity: item.quantity || "",
        parent_cost_item: item?.product_id?._id || "",
        comment: item.comment || "",
      })) || [{ quantity: "", parent_cost_item: "", comment: "" }],
      reason: itemData?.description || "",
      work_front: itemData?.project_id?._id || "",
      priority_level: itemData?.priority || "Normal",
      doc: "",
      due_date: itemData?.due_date || "",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const payload = new FormData();
      payload.append("id", itemData?._id);
      payload.append("title", values.title);
      payload.append("items", JSON.stringify(values.items));
      payload.append("due_date", values.due_date);
      payload.append("description", values.reason);
      payload.append("project_id", values.work_front);
      payload.append("priority", values.priority_level);
      if (values.doc) {
        payload.append("files", values.doc);
      }

      Swal.fire({
        title: "Update Purchase Request?",
        text: "You are about to modify this requisition order. This action cannot be undone.",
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
        window.location.reload(); // If a full page refresh is intended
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
      className="fixed inset-0 z-[10000] flex justify-end bg-black bg-opacity-60"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-4xl h-full bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            Edit Order Request ({itemData?.so_req_no})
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <label htmlFor="title" className={labelStyles}>
                    Form Title <span className="text-red-500">*</span>
                  </label>
                  <Select
                    id="title"
                    showSearch
                    value={values.title || undefined}
                    onChange={(value) => setFieldValue("title", value)}
                    className="w-full"
                    placeholder="Select Form Title"
                    getPopupContainer={(trigger) => trigger.parentElement}
                  >
                    <Option value="MATERIAL REQUISITION ORDER FORM">
                      MATERIAL REQUISITION ORDER
                    </Option>
                    <Option value="PRE-DRAFT REQUISITION ORDER FORM">
                      PRE-DRAFT REQUISITION ORDER
                    </Option>
                    <Option value="PERSONAL PROTECTION EQUIPMENT REQUISITION ORDER FORM">
                      PPE REQUISITION ORDER
                    </Option>
                    <Option value="NEW HIRES/REPLACEMENT REQUISITION ORDER FORM">
                      NEW HIRE/REPLACEMENT ORDER
                    </Option>
                  </Select>
                  {errors.title && touched.title && (
                    <span className={errorMsgStyles}>
                      {errors.title as string}
                    </span>
                  )}
                </div>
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
                    getPopupContainer={(trigger) => trigger.parentElement}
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
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                      <div className="lg:col-span-2">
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
                      <div className="lg:col-span-2">
                        <label className={labelStyles}>Comments</label>
                        <Input
                          type="text"
                          name={`items[${index}].comment`}
                          value={item.comment}
                          onChange={handleChange}
                          placeholder="Optional notes"
                        />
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
                        { quantity: "", parent_cost_item: "", comment: "" },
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
                      current && current < dayjs().startOf("day")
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
                    New Supporting Document (Optional)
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
            className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#99002E]  hover:bg-[#99001B]  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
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
                Processing...
              </div>
            ) : (
              "Update Requisition"
            )}
          </button>
        </footer>
      </div>
    </div>
  );
};

export default EditOrderRequest;
