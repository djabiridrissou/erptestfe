import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Input } from "antd";
import { useFetchCostCodesQuery } from "../../redux/features/accounts/chart_of_accounts";
import { Select } from "antd";
import {
  useEditStockItemMutation,
  useFetchStockCategoriesQuery,
} from "../../redux/features/inventory/stock";
import { useFetchSuppliersQuery } from "../../redux/features/finance/suppliers";
const { Option } = Select;
import { units } from "../../utils/generalData";


const schema = Yup.object().shape({
  parent_cost_item: Yup.string().required("Parent cost code is required."),
  code: Yup.string().required("Item code/ID is required."),
  description: Yup.string().required("Item description is required."),
  category: Yup.string().required("Item category is required."),
  average_price: Yup.number().required(
    "Average Price is required is required."
  ),

  reorder_level: Yup.string().required("Reorder level is required."),
});

const EditStock = ({ setOpen, refetch, itemData }: any) => {
  console.log("item", itemData)
  const { data: costCodes } = useFetchCostCodesQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "description",
    sortOrder: "asc",
    coa_id: "",
  });

  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const { data: categoriesData } = useFetchStockCategoriesQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const [updateProduct, { data, isSuccess, isLoading, error }] =
    useEditStockItemMutation();
  const formik = useFormik({
    initialValues: {
      parent_cost_item: (itemData?.parent_cost_item?._id as string) || "",
      code: (itemData?.code as string) || "",
      pat_number: (itemData?.pat_number as string) || "",
      description: (itemData?.description as string) || "",
      category: (itemData?.category?._id as string) || "",
      specifications: (itemData?.specifications as string) || "",
      unit_of_measure: (itemData?.unit_of_measure as string) || "",
      measure: (itemData?.measure as string) || "",
      reorder_level: (itemData?.reorder_level as string) || "",
      maximum_stock_level: (itemData?.maximum_stock_level as string) || "",
      in_stock: (itemData?.in_stock as string) || 0,
      stock_location: (itemData?.stock_location as string) || "",
      average_price: (itemData?.average_price as string) || "",
      supplier_id: (itemData?.suppliers[0]?.supplier_id?._id as string) || "",
    },
    validationSchema: schema,
    onSubmit: async () => {
      await updateProduct({ reqBody: values, id: itemData?._id });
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

  const { errors, touched, values, setValues, handleChange, handleSubmit } =
    formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <h1 className="text-center text-lg text-[#000] font-medium my-3">
        Edit Item
      </h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <section className="flex justify-between gap-6">
          {/* <div className="w-1/2">
            <label htmlFor="parent_cost_item" className={`${styles.label}`}>
              Parent Cost Code
            </label>
            <Select
              id="parent_cost_item"
              showSearch
              value={values.parent_cost_item}
              // disabled
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  parent_cost_item: value,
                }));
              }}
              className="w-full"
              placeholder="Select Parent Cost Code E.g Steel	"
              optionFilterProp="children" // Enables filtering based on option text
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {costCodes?.data &&
                costCodes?.data.map((item: any, i: number) => (
                  <Option
                    key={i}
                    value={item?._id}
                    label={`${item.description}`}
                  >
                    {`${item.description} - (${item.code})`}
                  </Option>
                ))}
            </Select>
            {errors.parent_cost_item && touched.parent_cost_item && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.parent_cost_item}
              </span>
            )}
          </div> */}
           <div className="w-1/2">
            <label htmlFor="parent_cost_item" className={`${styles.label}`}>
              Parent Cost Code <span className="text-[red]">*</span>
            </label>
            <Select
              id="parent_cost_item"
              showSearch
              value={values.parent_cost_item}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  parent_cost_item: value,
                }));
              }}
              className="w-full"
              placeholder="Select Parent Cost Code E.g Steel	"
              optionFilterProp="children" // Enables filtering based on option text
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {costCodes?.data &&
                costCodes?.data.map((item: any, i: number) => (
                  <Option
                    key={i}
                    value={item?._id}
                    label={`${item.description}`}
                  >
                    {`${item.description} - (${item.code})`}
                  </Option>
                ))}
            </Select>
            {errors.parent_cost_item && touched.parent_cost_item && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.parent_cost_item}
              </span>
            )}
          </div>

          <div className="w-1/2">
            <label htmlFor="code" className={`${styles.label}`}>
              Item Code/ID
            </label>
            <Input
              type="text"
              id="code"
              value={values.code}
              onChange={handleChange}
              placeholder="Ex. ITM-1001"
            />
            {errors.code && touched.code && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.code}
              </span>
            )}
          </div>
        </section>

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="description" className={`${styles.label}`}>
              Description
            </label>
            <Input
              type="text"
              id="description"
              value={values.description}
              onChange={handleChange}
              placeholder="Ex. Steel Rod (12mm)"
            />
            {errors.description && touched.description && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.description}
              </span>
            )}
          </div>

          <div className="w-1/2">
            <label htmlFor="pat_number" className={`${styles.label}`}>
              Part Number
            </label>
            <Input
              type="text"
              id="pat_number"
              value={values.pat_number}
              onChange={handleChange}
              placeholder="Ex. PN-003"
            />
            {errors.pat_number && touched.pat_number && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.pat_number}
              </span>
            )}
          </div>
        </section>

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="category" className={`${styles.label}`}>
              Category
            </label>
            <Select
              id="category"
              showSearch
              value={values.category}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  category: value,
                }));
              }}
              className="w-full"
              placeholder="Select Category E.g Tools"
              optionFilterProp="children" // Enables filtering based on option text
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {categoriesData?.data &&
                categoriesData?.data.map((item: any, i: number) => (
                  <Option key={i} value={item?._id} label={`${item.name}`}>
                    {`${item.name}`}
                  </Option>
                ))}
            </Select>
            {errors.category && touched.category && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.category}
              </span>
            )}
          </div>

          <div className="w-1/2">
            <label htmlFor="specifications" className={`${styles.label}`}>
              Specifications
            </label>
            <Input
              type="text"
              id="specifications"
              value={values.specifications}
              onChange={handleChange}
              placeholder="Ex. Diameter: 12mm, Grade: Fe 415/Fe 500, Material: TMT Steel, Length: 12m"
            />
            {errors.specifications && touched.specifications && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.specifications}
              </span>
            )}
          </div>
        </section>

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="average_price" className={`${styles.label}`}>
              Average Price ($)
            </label>
            <Input
              type="number"
              // disabled
              id="average_price"
              value={values.average_price}
              onChange={handleChange}
              placeholder="Ex.20.98"
            />
            {errors.average_price && touched.average_price && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.average_price}
              </span>
            )}
          </div>
          <div className="w-1/2">
            <label htmlFor="unit" className={`${styles.label}`}>
              Unit of Measurement
            </label>
            <Select
              id="unit_of_measure"
              showSearch
              value={values.unit_of_measure}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  unit_of_measure: value,
                }));
              }}
              className="w-full"
              placeholder="Select Unit E.g Pieces"
              optionFilterProp="children" // Enables filtering based on option text
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {units.map((unit) => (
                <Option key={unit.value} value={unit.label} label={unit.label}>
                  {unit.label}
                </Option>
              ))}
            </Select>
            {errors.unit_of_measure && touched.unit_of_measure && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.unit_of_measure}
              </span>
            )}
          </div>
        </section>

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="reorder_level" className={`${styles.label}`}>
              Reorder Level
            </label>
            <Input
              type="number"
              id="reorder_level"
              value={values.reorder_level}
              onChange={handleChange}
              placeholder="Ex. 10"
            />
            {errors.reorder_level && touched.reorder_level && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.reorder_level}
              </span>
            )}
          </div>

          <div className="w-1/2">
            <label htmlFor="maximum_stock_level" className={`${styles.label}`}>
              Maximum Stock Level
            </label>
            <Input
              type="number"
              id="maximum_stock_level"
              value={values.maximum_stock_level}
              onChange={handleChange}
              placeholder="Ex. 100"
            />
            {errors.maximum_stock_level && touched.maximum_stock_level && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.maximum_stock_level}
              </span>
            )}
          </div>
        </section>

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="stock_location" className={`${styles.label}`}>
              Stock Location
            </label>
            <Input
              type="text"
              id="stock_location"
              value={values.stock_location}
              onChange={handleChange}
              placeholder="Ex. Warehouse B - Shelf 3"
            />
            {errors.stock_location && touched.stock_location && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.stock_location}
              </span>
            )}
          </div>

          <div className="w-1/2">
            <label htmlFor="supplier_id" className={`${styles.label}`}>
              Supplier/Vendor
            </label>
            <Select
              id="supplier_id"
              showSearch
              value={values.supplier_id}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  supplier_id: value,
                }));
              }}
              className="w-full"
              placeholder="Select Supplier	"
              optionFilterProp="children"
            >
              {suppliersData?.data &&
                suppliersData?.data.map((item: any, i: number) => (
                  <Option key={i} value={item?._id} label={`${item.name}`}>
                    {item.name}
                  </Option>
                ))}
            </Select>
            {errors.supplier_id && touched.supplier_id && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.supplier_id}
              </span>
            )}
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
  );
};

export default EditStock;
