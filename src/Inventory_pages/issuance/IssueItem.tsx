import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useEmployeeFullListQuery } from "../../redux/features/employee/employeeApi";
import { useFetchStockItemsQuery } from "../../redux/features/inventory/stock";
import { useEffect, useState } from "react";
import { formatDate } from "../../utils/helperFunction";
import { useIssueStockItemMutation } from "../../redux/features/finance/issuance";
import Swal from "sweetalert2";
import { useProjectsListQuery } from "../../redux/features/finance/projects";

const schema = Yup.object().shape({
  items: Yup.array()
    .of(
      Yup.object().shape({
        product_id: Yup.string().required("Item is required."),
        quantity_issued: Yup.number()
          .min(1, "Quantity issued must be greater than or equal to 1")
          .required("Quantity issued is required."),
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

const IssueItem = ({ setOpen, refetch }: any) => {
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const { data: projectsData } = useProjectsListQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
  });

  const { data: employeeList } = useEmployeeFullListQuery({});

  const [issueItem, { data, isSuccess, isLoading, error }] =
    useIssueStockItemMutation();

  const formik = useFormik({
    initialValues: {
      items: [{ product_id: "", quantity_issued: "" }] as any,
      issued_to: "",
      product_id: "",
      quantity_issued: "",
      waybill_no: "",
      work_front: "",
      doc: "",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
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
          try {
            await issueItem(values);
            Swal.fire(
              "Issued!",
              "The item has been successfully issued.",
              "success"
            );
          } catch (error) {
            Swal.fire(
              "Error!",
              "There was an issue processing your request. Please try again later.",
              "error"
            );
          }
        }
      });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Completed";
      Swal.fire({
        title: "Issued!",
        text: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          setOpen(false);
          refetch();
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

  const { data: stockInventoryData } = useFetchStockItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    project_id: formik.values.work_front,
  });

  const {
    errors,
    touched,
    values,
    setValues,
    setFieldValue,
    handleChange,
    handleSubmit,
  } = formik;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-extrabold my-3">
            STOCK ISSUANCE FORM
          </h1>

          <div className="text-black">
            <section className=" grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm hidden">
              {/* Left Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">Date:</span>{" "}
                  <span className="">{formatDate(new Date())}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Item Parent CC:
                  </span>{" "}
                  <span className="">
                    {`${selectedProduct?.parent_cost_item?.code}. ${selectedProduct?.parent_cost_item?.description}` ||
                      "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Item Code:</span>{" "}
                  <span className="">{selectedProduct?.code || "-"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Part No:</span>{" "}
                  <span className="">{selectedProduct?.pat_number || "-"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-bold text-black">Description:</span>{" "}
                  <span className="">
                    {selectedProduct?.description || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Unit of Measure:
                  </span>{" "}
                  <span className="">
                    {selectedProduct?.unit_of_measure || "-"}
                  </span>
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Specification:
                  </span>{" "}
                  <span className="">
                    {selectedProduct?.specifications || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Category:</span>{" "}
                  <span className="">
                    {selectedProduct?.category?.name || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Stock Location:
                  </span>{" "}
                  <span className="">
                    {selectedProduct?.stock_location || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Quantity in Stock:
                  </span>{" "}
                  <span className="">{selectedProduct?.in_stock}</span>
                </p>
                <p className="text-sm bg-amber-100 font-bold">
                  <span className="font-semibold text-black">
                    Project Stock:
                  </span>{" "}
                  <span className="">{selectedProduct?.project_stock}</span>
                </p>
              </div>
            </section>
          </div>

          <br />
          <br />
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="work_front" className={`${styles.label}`}>
                  Project/Work Front <span className="text-[red]">*</span>
                </label>
                <Select
                  id="work_front"
                  showSearch
                  value={values.work_front}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      work_front: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select the project or work front"
                  optionFilterProp="children"
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  {projectsData?.data &&
                    projectsData?.data.map((item: any, i: number) => (
                      <Option
                        key={i}
                        value={item?._id}
                        label={`${item.description} - ${item.project_code} `}
                        className={
                          item.project_code === "JPROJ-001" && `!hidden`
                        }
                      >
                        {item.description} - {item.project_code}
                      </Option>
                    ))}
                </Select>
                {errors.work_front && touched.work_front && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.work_front}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="stock_location" className={`${styles.label}`}>
                  Issued To <span className="text-[red]">*</span>
                </label>
                <Select
                  showSearch
                  placeholder="Select Employee"
                  optionFilterProp="label"
                  style={{
                    width: "100%",
                  }}
                  value={values.issued_to}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      issued_to: value,
                    }));
                  }}
                  filterOption={(input, option) =>
                    (option?.label as string)
                      ?.toLowerCase()
                      ?.includes(input.toLowerCase())
                  }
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
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2 hidden">
                <label htmlFor="quantity_issued" className={`${styles.label}`}>
                  Quantity Issued <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="quantity_issued"
                  value={values.quantity_issued}
                  onChange={handleChange}
                  placeholder="Ex. 5"
                  min={1}
                />
                {errors.quantity_issued && touched.quantity_issued && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.quantity_issued}
                  </span>
                )}
              </div>
              <div className="w-1/2 hidden">
                <label htmlFor="product_id" className={`${styles.label}`}>
                  Select Item <span className="text-[red]">*</span>
                </label>
                <Select
                  id="product_id"
                  mode="multiple"
                  showSearch
                  value={values.product_id}
                  disabled={!values?.work_front}
                  onChange={(value) => {
                    const selectedItem = stockInventoryData?.data.find(
                      (item) => item._id === value
                    );

                    setValues((prev) => ({
                      ...prev,
                      product_id: value,
                    }));
                    setSelectedProduct(selectedItem || null);
                  }}
                  className="w-full"
                  placeholder="Select the Item"
                  optionFilterProp="children"
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  {stockInventoryData?.data &&
                    stockInventoryData?.data.map((item: any, i: number) => (
                      <Option
                        key={i}
                        value={item?._id}
                        label={`${item.description} - ${item.code} `}
                      >
                        {item.pat_number && `${item.pat_number} - `} {item.code}
                        - {item.description}
                      </Option>
                    ))}
                </Select>
                {errors.product_id && touched.product_id && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.product_id}
                  </span>
                )}
              </div>
            </section>

            <section className="">
              {formik.values.items.map((item, index) => {
                // Get selected product IDs
                const selectedProductIds = formik.values.items.map(
                  (i) => i.product_id
                );

                return (
                  <div key={index} className="flex gap-4 mb-2 w-full">
                    {/* Select Item Field */}
                    <div className="flex flex-col w-full">
                      <label>
                        Select Item <span className="text-[red]">*</span>
                      </label>
                      <Select
                        showSearch
                        filterOption={(input, option: any) =>
                          option.label
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
                        optionFilterProp="label"
                        id={`items[${index}].product_id`}
                        value={
                          item.product_id
                            ? stockInventoryData?.data.find(
                                (stockItem) => stockItem._id === item.product_id
                              )?.description || ""
                            : undefined
                        }
                        onChange={(value) => {
                          formik.setFieldValue(
                            `items[${index}].product_id`,
                            value
                          );
                        }}
                        options={stockInventoryData?.data
                          .filter(
                            (stockItem) =>
                              !selectedProductIds.includes(stockItem._id)
                          ) // Exclude selected items
                          .map((stockItem) => ({
                            label: `${
                              stockItem.pat_number
                                ? `${stockItem.pat_number} - `
                                : ""
                            }${stockItem.description} - ${stockItem.code}`,
                            value: stockItem._id,
                          }))}
                        placeholder="Select an item"
                      />

                      {formik.touched.items?.[index]?.product_id &&
                        formik.errors.items?.[index]?.product_id && (
                          <span className="text-red-500 text-sm">
                            {formik.errors.items[index].product_id}
                          </span>
                        )}
                    </div>

                    {/* Quantity Issued Field */}
                    <div className="flex flex-col w-full">
                      <label>
                        Quantity Issued <span className="text-[red]">*</span>
                      </label>
                      <Input
                        type="number"
                        name={`items[${index}].quantity_issued`}
                        value={item.quantity_issued}
                        onChange={formik.handleChange}
                        placeholder="Ex. 5"
                      />
                      {formik.touched.items?.[index]?.quantity_issued &&
                        formik.errors.items?.[index]?.quantity_issued && (
                          <span className="text-red-500 text-sm">
                            {formik.errors.items[index].quantity_issued}
                          </span>
                        )}
                    </div>

                    {/* Add/Remove Buttons */}
                    <div className="flex items-center gap-1 mt-4">
                      <button
                        type="button"
                        className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                        onClick={() =>
                          formik.setFieldValue(
                            "items",
                            formik.values.items.filter((_, i) => i !== index)
                          )
                        }
                      >
                        -
                      </button>
                      <button
                        type="button"
                        className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                        onClick={() =>
                          formik.setFieldValue("items", [
                            ...formik.values.items,
                            { product_id: "", quantity_issued: "" },
                          ])
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="doc" className={`${styles.label}`}>
                  Request Document (pdf/image){" "}
                </label>
                <Input
                  type="file"
                  id="doc"
                  // multiple
                  name={values.doc}
                  onChange={(event: any) => {
                    setFieldValue("doc", event.currentTarget.files[0]);
                  }}
                  accept=".pdf, .jpg, .jpeg, .png"
                />
                {errors.doc && touched.doc && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.doc as string}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                {/* <label htmlFor="waybill_no" className={`${styles.label}`}>
                  Waybill No <span className="text-[red]"></span>
                </label>
                <Input
                  type="text"
                  id="waybill_no"
                  value={values.waybill_no}
                  onChange={handleChange}
                  placeholder="Ex. WB-20241218-6823"
                  min={1}
                />
                {errors.waybill_no && touched.waybill_no && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.waybill_no}
                  </span>
                )} */}
              </div>
            </section>
            <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
              <button
                type="submit"
                className={`${styles.small_btn} `}
                disabled={isLoading}
              >
                {isLoading ? "Please wait" : "Submit"}
              </button>
            </div>
            <br />
          </form>
        </div>
      </div>
    </div>
  );
};

export default IssueItem;
