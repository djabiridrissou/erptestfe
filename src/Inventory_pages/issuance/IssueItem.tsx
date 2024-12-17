import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { units } from "../../utils/generalData";
import { useEmployeeFullListQuery } from "../../redux/features/employee/employeeApi";
import { useFetchStockItemsQuery } from "../../redux/features/inventory/stock";
import { useEffect, useState } from "react";
import { formatDate } from "../../utils/helperFunction";
import { useIssueStockItemMutation } from "../../redux/features/finance/issuance";
import Swal from "sweetalert2";

const schema = Yup.object().shape({
  product_id: Yup.string().required("Parent cost code is required."),
  quantity_issued: Yup.number()
    .min(1, "Quantity issued must be greater than or equal to 1")
    .required("Quantity issued is required."),
  issue_to: Yup.string().required("Issue to is required."),
  category: Yup.string().required("Item category is required."),
  average_price: Yup.number().required(
    "Average Price is required is required."
  ),

  reorder_level: Yup.string().required("Reorder level is required."),
});

const IssueItem = ({ setOpen }: any) => {
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const { data: stockInventoryData, refetch } = useFetchStockItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
  });

  const { data: employeeList } = useEmployeeFullListQuery({});

  const [issueItem, { data, isSuccess, isLoading, error }] =
    useIssueStockItemMutation();

  const formik = useFormik({
    initialValues: {
      issue_to: "",
      product_id: "",
      quantity_issued: "",
    },
    validationSchema: schema,
    onSubmit: async () => {
      await issueItem(values);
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
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen 800px:w-[25%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-lg text-[#000] font-medium my-3">
            Stock Issuance Form
          </h1>

          <div className="text-black">
            <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
              {/* Left Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-gray-700">Date:</span>{" "}
                  <span className="text-gray-900">
                    {formatDate(new Date())}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-gray-700">
                    Item Parent CC:
                  </span>{" "}
                  <span className="text-gray-900">
                    {selectedProduct?.parent_cost_item || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-gray-700">
                    Item Code:
                  </span>{" "}
                  <span className="text-gray-900">
                    {selectedProduct?.code || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-gray-700">Part No:</span>{" "}
                  <span className="text-gray-900">
                    {selectedProduct?.pat_number || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-gray-700">
                    Description:
                  </span>{" "}
                  <span className="text-gray-900">
                    {selectedProduct?.parent_cost_item || "-"}
                  </span>
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-gray-700">
                    Specification:
                  </span>{" "}
                  <span className="text-gray-900">
                    {selectedProduct?.specifications || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-gray-700">Category:</span>{" "}
                  <span className="text-gray-900">
                    {selectedProduct?.category || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-gray-700">
                    Stock Location:
                  </span>{" "}
                  <span className="text-gray-900">
                    {selectedProduct?.stock_location || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-gray-700">
                    Quantity in Stock:
                  </span>{" "}
                  <span className="text-gray-900">
                    {selectedProduct?.in_stock}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-gray-700">
                    Unit of Measure:
                  </span>{" "}
                  <span className="text-gray-900">
                    {selectedProduct?.unit_of_measure || "-"}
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
                <label htmlFor="product_id" className={`${styles.label}`}>
                  Select Item <span className="text-[red]">*</span>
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
                        {item.description} - {item.code}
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
            </section>

            <section className="flex justify-between gap-6">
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
                  value={values.issue_to}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      issue_to: value,
                    }));
                  }}
                  filterOption={(input, option) =>
                    (option?.label as string)
                      ?.toLowerCase()
                      ?.includes(input.toLowerCase())
                  }
                >
                  {employeeList &&
                    employeeList.length > 0 &&
                    employeeList.map((employee: any, i: number) => (
                      <Option
                        key={i}
                        value={employee.id}
                        label={`${employee.staff_id} - ${employee.firstname} ${employee.lastname}`}
                      >
                        {employee.staff_id} - {employee.firstname}
                        {employee.lastname}
                      </Option>
                    ))}
                </Select>
              </div>

              <div className="w-1/2"></div>
            </section>

            <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
              <button
                type="submit"
                className={`${styles.small_btn} `}
                // disabled={isLoading}
              >
                {false ? "Please wait" : "Submit"}
              </button>
            </div>
            <br />
          </form>

        </div>
      </div>
    </div>
  );
};


import React, { useRef } from "react";
import SignatureCanvas from "react-signature-canvas";

const SignatureComponent = () => {
  const sigCanvas = useRef(null);

  // Function to clear the signature pad
  const clear = () => {
    sigCanvas.current.clear();
  };

  // Function to save signature as an image (Base64)
  const save = () => {
    const dataURL = sigCanvas.current.toDataURL();
    console.log("Signature saved as:", dataURL); // Save this to backend or handle accordingly
  };

  return (
    <div className="signature-pad">
      <h2>Sign Below</h2>
      <SignatureCanvas
        ref={sigCanvas}
        penColor="black"
        canvasProps={{
          className: "signature-canvas w-full h-[200px] border",
        }}
      />
      <div className="flex space-x-4 mt-4">
        <button onClick={clear} className="px-4 py-2 bg-red-500 text-white">
          Clear
        </button>
        <button onClick={save} className="px-4 py-2 bg-green-500 text-white">
          Save
        </button>
      </div>
    </div>
  );
};



export default IssueItem;
