import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import {
  useFetchStockItemsQuery,
  useFetchStockItemQuery,
  useFetchStockBatchDataQuery,
  useTransferStockMutation,
} from "../../redux/features/inventory/stock";
import { useEffect, useState } from "react";
import { formatDate } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { useProjectsListQuery } from "../../redux/features/finance/projects";

const schema = Yup.object().shape({
  product_id: Yup.string().required("Item is required."),
  batch_id: Yup.string().required("Stock batch to transfer from is required."),
  transfer_quantity: Yup.number()
    .min(1, "Quantity to transfer must be greater than or equal to 1")
    .required("Quantity to transfer is required."),
  from_project: Yup.string().required("From project / Source is required."),
  to_project: Yup.string().required("To project / Destination is required."),
});

const ReassignStock = ({ setOpen, refetch }: any) => {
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

  const [transferStock, { data, isSuccess, isLoading, error }] =
    useTransferStockMutation();

  const formik = useFormik({
    initialValues: {
      from_project: "",
      to_project: "",
      product_id: "",
      batch_id: "",
      transfer_quantity: "",
      waybill_no: "",
      doc: "",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const batches = [
        {
          batch_id: values.batch_id,
          stock_transfer: values.transfer_quantity,
        },
      ];

      Swal.fire({
        title: "Are you sure?",
        text: "This action will transfer stock from one project to another.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, issue the item",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await transferStock({ batches, project_id: values.to_project });
          } catch (error) {
            console.log(error);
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

  const {
    errors,
    touched,
    values,
    setValues,
    setFieldValue,
    handleChange,
    handleSubmit,
  } = formik;

  const { data: StockItem } = useFetchStockItemQuery({
    id: values.product_id,
    project_id: "",
  });

  const { data: batchDetails } = useFetchStockBatchDataQuery({
    product_id: values.product_id,
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
    project_id: values.from_project,
  });

  const { data: stockInventoryData } = useFetchStockItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    project_id: values.from_project,
  });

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
            TRANSFER STOCK TO PROJECT
          </h1>

          <div className="text-black">
            <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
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
                    {selectedProduct?.parent_cost_item
                      ? `${selectedProduct.parent_cost_item.code || "-"} ${
                          selectedProduct.parent_cost_item.description || "-"
                        }`
                      : "-"}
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
                <p className="text-sm">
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
                <label htmlFor="from_project" className={`${styles.label}`}>
                  From Project / Source <span className="text-[red]">*</span>
                </label>
                <Select
                  id="from_project"
                  showSearch
                  value={values.from_project}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      from_project: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select the source project"
                  optionFilterProp="children"
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  {projectsData?.data &&
                    projectsData.data
                      .filter((item: any) => values.to_project !== item._id)
                      .map((item: any, i: number) => (
                        <Option
                          key={i}
                          value={item._id}
                          label={`${item.description} - ${item.code}`}
                        >
                          {item.project_code === "JPROJ-001"
                            ? "Global Inventory"
                            : `${item.description} - ${item.project_code}`}
                        </Option>
                      ))}
                </Select>
                {errors.from_project && touched.from_project && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.from_project}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="to_project" className={`${styles.label}`}>
                  To Project / Destination <span className="text-[red]">*</span>
                </label>
                <Select
                  id="to_project"
                  showSearch
                  value={values.to_project}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      to_project: value,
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
                    projectsData.data
                      .filter((item: any) => values.from_project !== item._id)
                      .map((item: any, i: number) => (
                        <Option
                          key={i}
                          value={item._id}
                          label={`${item.description} - ${item.code}`}
                        >
                          {item.project_code === "JPROJ-001"
                            ? "Global Inventory"
                            : `${item.description} - ${item.project_code}`}
                        </Option>
                      ))}
                </Select>
                {errors.to_project && touched.to_project && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.to_project}
                  </span>
                )}
              </div>
            </section>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="product_id" className={`${styles.label}`}>
                  Select Stock Item <span className="text-[red]">*</span>
                </label>
                <Select
                  id="product_id"
                  showSearch
                  value={values.product_id}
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
                        {item.pat_number && `${item.pat_number} - `} {item.code}{" "}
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

              <div className="w-1/2">
                <label htmlFor="batch_id" className={`${styles.label}`}>
                  Stock Batch <span className="text-[red]">*</span>
                </label>
                <Select
                  id="batch_id"
                  showSearch
                  value={values.batch_id}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      batch_id: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select the project or work front"
                  optionFilterProp="children"
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  {batchDetails?.data &&
                    batchDetails?.data.map((item: any, i: number) => (
                      <Option
                        key={i}
                        value={item?._id}
                        label={`${item.supplier_id?.name} - (${item.remaining_quantity}) `}
                      >
                        {`${item.supplier_id?.name} _ (qty:${item.remaining_quantity}) _ $${item.unit_price}`}{" "}
                      </Option>
                    ))}
                </Select>
                {errors.batch_id && touched.batch_id && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.batch_id}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label
                  htmlFor="transfer_quantity"
                  className={`${styles.label}`}
                >
                  Quantity to Transfer <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="transfer_quantity"
                  value={values.transfer_quantity}
                  onChange={handleChange}
                  placeholder="Ex. 5"
                  min={1}
                />
                {errors.transfer_quantity && touched.transfer_quantity && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.transfer_quantity}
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
      </div>
    </div>
  );
};

export default ReassignStock;
