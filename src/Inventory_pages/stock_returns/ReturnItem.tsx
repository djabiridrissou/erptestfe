import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useEmployeeFullListQuery } from "../../redux/features/employee/employeeApi";
import { useEffect, useState } from "react";
import { formatDate } from "../../utils/helperFunction";
import {
  useFetchDistributionLogQuery,
} from "../../redux/features/finance/issuance";
import Swal from "sweetalert2";
import TextArea from "antd/es/input/TextArea";
import { useReturnStockItemMutation } from "../../redux/features/inventory/return";


const schema = Yup.object().shape({
  issuance_id: Yup.string().required("Issuance ID is required."),
  quantity_returned: Yup.number()
    .min(1, "Quantity returned must be greater than or equal to 1")
    .required("Quantity returned is required."),
  returned_by: Yup.string().required("Returned by is required."),
});

const ReturnItem = ({ setOpen, refetch }: any) => {
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const { data: distributionLogData } = useFetchDistributionLogQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    startDate: "",
    endDate: "",
  });

  const { data: employeeList } = useEmployeeFullListQuery({});

  const [returnItem, { data, isSuccess, isLoading, error }] =
  useReturnStockItemMutation();

  const formik = useFormik({
    initialValues: {
      issuance_id: "",
      quantity_returned: "",
      returned_by: "",
      reason: "",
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
        confirmButtonText: "Yes, return the item",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await returnItem(values);
            Swal.fire(
              "Issued!",
              "The item has been successfully returned.",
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
        title: "Returned!",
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

  const { errors, touched, values, setValues, handleChange, handleSubmit } =
    formik;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen 800px:w-[25%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-extrabold my-3">
            STOCK RETURN FORM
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
                  <span className="font-bold text-black">Issuance:</span>{" "}
                  <span className="">{selectedProduct?.issuance_no}</span>
                </p>
                <p className="text-sm">
                  <span className="font-bold text-black">Issued By:</span>{" "}
                  <span className="">
                    {selectedProduct?.issued_by && selectedProduct?.issued_by?.firstname +
                      " " +
                      selectedProduct?.issued_by?.lastname}{" "}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-bold text-black">Issued To:</span>{" "}
                  <span className="">
                    {selectedProduct?.issued_to && selectedProduct?.issued_to?.firstname +
                      " " +
                      selectedProduct?.issued_to?.lastname}
                  </span>
                </p>

                <p className="text-sm">
                  <span className="font-bold text-black">Quantity Issued:</span>{" "}
                  <span className="">{selectedProduct?.quantity_issued}</span>
                </p>
                <p className="text-sm">
                  <span className="font-bold text-black">
                    Quantity Returned:
                  </span>{" "}
                  <span className="">{selectedProduct?.quantity_returned}</span>
                </p>
                <p className="text-sm">
                  <span className="font-bold text-black">Net Issued:</span>{" "}
                  <span className="">{selectedProduct?.net_issued}</span>
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">Item Code:</span>{" "}
                  <span className="">{selectedProduct?.product_id?.code}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Part No:</span>{" "}
                  <span className="">
                    {selectedProduct?.product_id?.pat_number}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-bold text-black">Description:</span>{" "}
                  <span className="">
                    {selectedProduct?.product_id?.description}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-bold text-black">Category:</span>{" "}
                  <span className="">
                    {selectedProduct?.product_id?.category}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-bold text-black">Stock Location:</span>{" "}
                  <span className="">
                    {selectedProduct?.product_id?.stock_location}
                  </span>
                </p>

                <p className="text-sm">
                  <span className="font-bold text-black">Unit of Measure:</span>{" "}
                  <span className="">
                    {selectedProduct?.product_id?.unit_of_measure}
                  </span>
                </p>
              </div>
            </section>
          </div>

          <br />
          <br />
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="issuance_id" className={`${styles.label}`}>
                  Select Issued Item <span className="text-[red]">*</span>
                </label>
                <Select
                  id="issuance_id"
                  showSearch
                  value={values.issuance_id}
                  onChange={(value) => {
                    const selectedItem = distributionLogData?.data.find(
                      (item) => item._id === value
                    );

                    setValues((prev) => ({
                      ...prev,
                      issuance_id: value,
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
                  {distributionLogData?.data &&
                    distributionLogData?.data.map((item: any, i: number) => (
                      <Option
                        key={i}
                        value={item?._id}
                        label={`${item.description} - ${item.code}`}
                      >
                        {item.issuance_no} - {item?.product_id?.description}
                      </Option>
                    ))}
                </Select>
                {errors.issuance_id && touched.issuance_id && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.issuance_id}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label
                  htmlFor="quantity_returned"
                  className={`${styles.label}`}
                >
                  Quantity Returned <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="quantity_returned"
                  value={values.quantity_returned}
                  onChange={handleChange}
                  placeholder="Ex. 5"
                  min={1}
                />
                {errors.quantity_returned && touched.quantity_returned && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.quantity_returned}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="returned_by" className={`${styles.label}`}>
                  Returned By <span className="text-[red]">*</span>
                </label>
                <Select
                  showSearch
                  placeholder="Select Employee"
                  optionFilterProp="label"
                  style={{
                    width: "100%",
                  }}
                  value={values.returned_by}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      returned_by: value,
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
                {errors.returned_by && touched.returned_by && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.returned_by}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="reason" className={`${styles.label}`}>
                  Reason
                </label>
                <TextArea
                  id="reason"
                  value={values.reason}
                  onChange={handleChange}
                  placeholder="Enter Reason"
                />
                {errors.reason && touched.reason && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.reason}
                  </span>
                )}
              </div>{" "}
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

export default ReturnItem;
