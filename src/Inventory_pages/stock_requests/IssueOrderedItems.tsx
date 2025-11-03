import Swal from "sweetalert2";
import { useEffect } from "react";
import { FaThumbsUp } from "react-icons/fa";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input, Select } from "antd";
import { DeleteOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { useFetchStockItemsQuery } from "@/redux/features/inventory/stock";
import { useProjectsListQuery } from "@/redux/features/finance/projects";
import { useEmployeeFullListQuery } from "@/redux/features/employee/employeeApi";
import { styles } from "@/styles";
import { useIssueRequestedStockItemsMutation } from "@/redux/features/catalog/stock-requests";
const { Option } = Select;

const schema = Yup.object().shape({
  items: Yup.array()
    .of(
      Yup.object().shape({
        product_id: Yup.string().required("Item is required."),
        rem_quantity: Yup.number()
          .min(0, "Remaining quantity cannot be negative.")
          .required("Remaining quantity is required."),
        quantity_issued: Yup.number()
          .min(0, "Quantity issued cannot be negative.")
          .required("Quantity issued is required.")
          .test(
            "not-more-than-rem",
            "Quantity issued cannot exceed remaining quantity.",
            function (value) {
              const { rem_quantity } = this.parent;
              return value <= rem_quantity;
            }
          ),
      })
    )
    .min(1, "At least one item must be added."),

  issued_to: Yup.string().required("Issued to is required."),
  work_front: Yup.string().required("Project or work front is required."),
  doc: Yup.mixed()
    .optional()
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, or .png file",
      (value: any) => {
        if (!value) return true;
        return (
          value &&
          [
            "application/pdf", // .pdf
            "image/jpeg", // .jpg
            "image/png", // .png
          ].includes(value.type)
        );
      }
    ),
});
const IssueOrderedItems = ({ order, setOpen, refetch }: any) => {
  const { data: employeeList } = useEmployeeFullListQuery({});

  const { data: projectsData } = useProjectsListQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
  });

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const [issueItem, { data, isSuccess, isLoading, error }] =
    useIssueRequestedStockItemsMutation();

  const formik = useFormik({
    initialValues: {
      title: order?.title || "",
      items: order?.items?.map((item: any) => ({
        product_id: item?.product_id?._id || "",
        quantity_issued: Number(item.quantity - item.issued_quantity) || 0,

        quantity: item.quantity || 0,
        issued_quantity: item.issued_quantity || 0,
        rem_quantity: Number(item.quantity - item.issued_quantity) || 0,
        comment: item.comment || "",
        issuance_comment: item.issuance_comment || "",
      })) || [
        {
          product_id: "",
          quantity_issued: "",
          quantity: "",
          comment: "",
          issuance_comment: "",
          issued_quantity: "",
        },
      ],
      work_front: order?.project_id?._id || "",
      doc: "",
      issued_to: "",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const payload = new FormData();
      payload.append("id", order?._id);
      payload.append("items", JSON.stringify(values.items));
      payload.append("project_id", values.work_front);
      payload.append(`issued_to`, values.issued_to);
      payload.append(`work_front`, values.work_front);
      if (values.doc) {
        payload.append("files", values.doc);
      }

      Swal.fire({
        title: "Are you sure?",
        text: "This action cannot be undone and may affect the quantity of the item being issued.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, issue the item",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          if (result.isConfirmed) {
            await issueItem({ payload, id: order?._id });
          }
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

  const { data: stockInventoryData } = useFetchStockItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    project_id: order?.project_id?._id,
  });

  const {
    errors,
    touched,
    values,
    setFieldValue,
    setValues,
    handleSubmit,
    handleChange,
  } = formik;

  const labelStyles = "block text-sm font-medium text-gray-700 mb-1";
  const errorMsgStyles = "text-red-500 text-xs mt-1";

  return (
    <>
      <div
        className="fixed inset-0 z-[1001] flex justify-end bg-black bg-opacity-60"
        onClick={handleClose}
      >
        <form
          className="w-full max-w-6xl h-full bg-gray-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out"
          onClick={(e) => e.stopPropagation()}
          onSubmit={handleSubmit}
        >
          {/* Header */}
          <header className="p-4 border-b bg-white">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-4">
                <img
                  src="/images/jodi-logo.png"
                  alt="JODI Logo"
                  className="h-12"
                />
                <div>
                  <h2 className="text-lg font-bold text-red-600 uppercase">
                    {order?.title || "Material Requisition Order Form"}
                  </h2>
                  <p className="text-sm text-gray-500 font-medium">
                    Request #: {order?.so_req_no}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-gray-500 hover:text-gray-800 text-2xl"
              >
                ×
              </button>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto p-2">
            <div className="bg-white rounded-lg border border-gray-200">
              {/* the issues space */}
              <section className="bg-white rounded-md shadow-sm p-5 border-l-4 border-blue-500 ">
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
                      disabled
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
                      disabled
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
              <section className="bg-white rounded-md shadow-sm p-5 border-l-4 border-green-500 mt-6">
                <h3 className="text-md font-semibold text-gray-700 mb-4">
                  Ordered Items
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
                          <DeleteOutlined
                            style={{ fontSize: "16px" }}
                            className="text-red-600"
                          />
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
                            value={item.product_id || undefined}
                            onChange={(value) =>
                              setFieldValue(`items[${index}].product_id`, value)
                            }
                            options={stockInventoryData?.data
                              .filter(
                                (stockItem) =>
                                  !values.items
                                    .map((i) => i.product_id)
                                    .includes(stockItem._id) ||
                                  item.product_id === stockItem._id
                              )
                              .map((stockItem) => ({
                                label: `${stockItem.pat_number && `(${stockItem.pat_number}) **` } ${stockItem.description}**(${stockItem.code})`,
                                value: stockItem._id,
                              }))}
                            placeholder="Select an item"
                            className="w-full cursor-pointer"
                            getPopupContainer={(trigger) =>
                              trigger.parentElement
                            }
                            disabled
                          />
                          {touched.items?.[index]?.product_id &&
                            errors.items?.[index]?.product_id && (
                              <span className={errorMsgStyles}>
                                {errors.items[index].product_id}
                              </span>
                            )}
                        </div>
                        <div className="">
                          <div>
                            <label className={labelStyles}>
                              Rem. Qty to be Issued <span className="text-red-500">*</span>
                            </label>
                            <Input
                              type="number"
                              name={`items[${index}].rem_quantity`}
                              value={item.rem_quantity}
                              onChange={handleChange}
                              placeholder="e.g., 10"
                              className=" read-only:cursor-not-allowed"
                              readOnly
                            />
                            {touched.items?.[index]?.rem_quantity &&
                              errors.items?.[index]?.rem_quantity && (
                                <span className={errorMsgStyles}>
                                  {errors.items[index].rem_quantity}
                                </span>
                              )}
                          </div>
                        </div>
                        <div>
                          <label className={labelStyles}>
                            Qty Issued <span className="text-red-500">*</span>
                          </label>
                          <Input
                            type="number"
                            name={`items[${index}].quantity_issued`}
                            value={item.quantity_issued}
                            onChange={handleChange}
                            placeholder="e.g., 10"
                          />
                          {touched.items?.[index]?.quantity_issued &&
                            errors.items?.[index]?.quantity_issued && (
                              <span className={errorMsgStyles}>
                                {errors.items[index].quantity_issued}
                              </span>
                            )}
                        </div>

                        <div className="lg:col-span-1">
                          <label className={labelStyles}>Issuer Comments</label>
                          <Input
                            type="text"
                            name={`items[${index}].issuance_comment`}
                            value={item.issuance_comment}
                            onChange={handleChange}
                            placeholder="Optional notes"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="mt-4 hidden">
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

              <section className="bg-white rounded-md shadow-sm p-5 border-l-4 border-purple-500 mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  <div>
                    <label htmlFor="priority_level" className={labelStyles}>
                      Issued To <span className="text-[red]">*</span>{" "}
                    </label>
                    <Select
                      showSearch
                      placeholder="Select Employee"
                      optionFilterProp="label"
                      style={{
                        width: "100%",
                      }}
                      value={values.issued_to}
                      onChange={(value) => setFieldValue("issued_to", value)}
                      filterOption={(input, option) =>
                        (option?.label as string)
                          ?.toLowerCase()
                          ?.includes(input.toLowerCase())
                      }
                      className="w-full"
                      getPopupContainer={(trigger) => trigger.parentElement}
                    >
                      <Option value="" label="choose">
                        - - - -
                      </Option>
                      {employeeList &&
                        employeeList.length > 0 &&
                        employeeList.map((employee: any, i: number) => (
                          <Option
                            key={i}
                            value={employee.id}
                            label={`${employee.staff_id} - ${employee.firstname} ${employee.lastname}`}
                          >
                            {employee.staff_id} -{" "}
                            {employee.firstname + " " + employee.lastname}
                          </Option>
                        ))}
                    </Select>
                    {errors.issued_to && touched.issued_to && (
                      <span className="text-red-500 pt-2 block fade-in">
                        {errors.issued_to}
                      </span>
                    )}
                  </div>

                  <div>
                    <label htmlFor="doc" className={labelStyles}>
                      Supporting Document (Optional)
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
            </div>
          </main>

          {/* Footer Actions */}
          <footer className="p-4 bg-white border-t flex justify-between items-center">
            <div className="p-4 bg-white border-t flex items-center gap-3"></div>

            <div className="p-4 bg-white border-t flex items-center gap-3">
              <button
                type="button"
                className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
              {/* Approve Button - BLUE */}
              <button
                type="submit"
                className={`${styles.small_btn} `}
                // disabled={order?.status !== "Pending"}
              >
                <FaThumbsUp /> Approve
              </button>
            </div>
          </footer>
        </form>
      </div>
    </>
  );
};

export default IssueOrderedItems;
