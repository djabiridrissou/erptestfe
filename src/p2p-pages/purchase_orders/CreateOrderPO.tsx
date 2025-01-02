import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { PageTitle } from "../../utils/PageTitle";
import { useCreatePOMutation } from "../../redux/features/p2p/procurements";
import { useFetchSuppliersQuery } from "../../redux/features/finance/suppliers";
import { formatNumber } from "../../utils/helperFunction";
import { useNaturalAccountSubSubItemsQuery } from "../../redux/features/accounts/chart_of_accounts";

const schema = Yup.object().shape({
  quantity: Yup.number()
    .min(1, "Quantity issued must be greater than or equal to 1")
    .required("Quantity issued is required."),

  paid_price: Yup.string().required("Unit price is required."),
  paid_total: Yup.string().required("Total Amount is required is required."),
  supplier_id: Yup.string().required("Supplier is required."),
  due_date: Yup.date().required("Expected date is required"),
});

const CreateOrderPO = ({ setOpen, refetch, order }: any) => {
  PageTitle("Create PO");

  const [calculatedPrice, setCalculatedPrice] = useState("");

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const { data: accountSubSubItems } = useNaturalAccountSubSubItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "description",
    sortOrder: "asc",
  });

  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });
  const [createPO, { data, isSuccess, isLoading, error }] =
    useCreatePOMutation();

  const formik = useFormik({
    initialValues: {
      id: order._id || "",
      quantity: order?.items[0]?.quantity || "",
      paid_price: "",
      paid_total: calculatedPrice || "",
      projected_price: order?.items[0]?.projected_price || "",
      projected_total: order?.items[0]?.projected_total || "",
      product_id: order.items[0]?.product_id?._id || "",
      due_date: "",
      supplier_id: "",
      extra_expenses: [{ description: "", amount: "" }],
      withholdings: [{ description: "", amount: "" }],
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const payload = {
        id: values.id,
        supplier_id: values.supplier_id,
        items: [
          {
            paid_price: values.paid_price,
            paid_total: values.paid_total,
            projected_price: Number(values.projected_price),
            projected_total: Number(values.projected_total),
            product_id: values.product_id,
            quantity: values.quantity,
          },
        ],
        due_date: values.due_date,
        extra_expenses: values.extra_expenses,
        withholdings: values.withholdings,
        currency: "USD",
      };

      const result = await Swal.fire({
        title: "Confirm Purchase Order?",
        text: "You are about to create a new Purchase Order. This action cannot be undone. Please confirm to proceed.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, Create PO",
        cancelButtonText: "Cancel",
      });

      if (result.isConfirmed) {
        try {
          await createPO(payload);
        } catch (error) {
          console.error("Error submitting purchase order:", error);
        }
      }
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

  useEffect(() => {
    const { quantity, paid_price } = formik.values;

    // Calculate the projected price based on the type and quantity
    if (paid_price && quantity) {
      const newPrice = parseFloat(paid_price) * quantity;
      setCalculatedPrice(newPrice.toFixed(2));
    } else {
      setCalculatedPrice("");
    }
  }, [values.quantity, values?.paid_price]);

  // Update `projected_price` dynamically in Formik
  useEffect(() => {
    formik.setFieldValue("paid_total", calculatedPrice);
  }, [calculatedPrice]);

  //handle extra expensaes change
  // const handleExtraExpensesChange = (index, e) => {
  //   const { name, value } = e.target;
  //   formik.setFieldValue(`extra_expenses[${index}].${name}`, value);
  // };
  const handleExtraExpensesChange = (index, value, name) => {
    formik.setFieldValue(`extra_expenses[${index}].${name}`, value);
  };

  const addExtraExpenses = () => {
    formik.setFieldValue("extra_expenses", [
      ...formik.values.extra_expenses,
      { description: "", amount: "" },
    ]);
  };

  const removeExtraExpenses = (index) => {
    const updatedExtras = formik.values.extra_expenses.filter(
      (_, i) => i !== index
    );
    formik.setFieldValue("extra_expenses", updatedExtras);
  };

  //witholdings
  const handleWithholdingsChange = (index, value, name) => {
    formik.setFieldValue(`withholdings[${index}].${name}`, value);
  };

  const addWithholdings = () => {
    formik.setFieldValue("withholdings", [
      ...formik.values.withholdings,
      { description: "", amount: "" },
    ]);
  };

  const removeWithholdings = (index) => {
    const updatedWitholdings = formik.values.extra_expenses.filter(
      (_, i) => i !== index
    );
    formik.setFieldValue("withholdings", updatedWitholdings);
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
            Create PO
          </h1>

          {order?.items &&
            order?.items?.map((item, i) => (
              <section
                className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
                key={i}
              >
                {/* Left Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black">Item Name:</span>{" "}
                    <span className="">{item?.product_id?.description}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Category:</span>{" "}
                    <span className="">{item?.product_id?.category}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Item Code:</span>{" "}
                    <span className="">{item?.product_id?.code}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Part Number:
                    </span>{" "}
                    <span className="">{item?.product_id?.pat_number}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Unit of Measure:
                    </span>{" "}
                    <span className="">
                      {item?.product_id?.unit_of_measure}
                    </span>
                  </p>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Quantity Requested:
                    </span>{" "}
                    <span className="">{item?.quantity}</span>{" "}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Average Unit Price:
                    </span>{" "}
                    <span className="">
                      ${formatNumber(item?.product_id?.average_price)}
                    </span>{" "}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Quantity In Stock:
                    </span>{" "}
                    <span className="">{item?.product_id?.in_stock}</span>{" "}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Reorder Level:
                    </span>{" "}
                    <span className="">{item?.product_id?.reorder_level}</span>{" "}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Maximum Stock Level:
                    </span>{" "}
                    <span className="">
                      {item?.product_id?.maximum_stock_level}
                    </span>{" "}
                  </p>
                </div>
              </section>
            ))}

          <br />
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="supplier_id" className={`${styles.label}`}>
                  Supplier/Vendor <span className="text-[red]">*</span>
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
              <div className="w-1/2">
                <label htmlFor="due_date" className={styles.label}>
                  Due Date <span className="text-[red]">*</span>
                </label>
                <input
                  type="date"
                  id="due_date"
                  className={`${styles.input} !py-0.5 text-[#6c757d] ${
                    errors.due_date && touched.due_date && "border-red-500"
                  }`}
                  value={values.due_date}
                  onChange={handleChange}
                />
                {errors.due_date && touched.due_date && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.due_date}
                  </span>
                )}
              </div>
            </section>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="quantity" className={`${styles.label}`}>
                  PO Quantity <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="quantity"
                  value={values.quantity}
                  onChange={handleChange}
                  placeholder="Ex. 5"
                  min={1}
                />
                {errors.quantity && touched.quantity && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.quantity as string}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="paid_price" className={`${styles.label}`}>
                  Unit Price ($) <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="paid_price"
                  value={values.paid_price}
                  onChange={handleChange}
                  placeholder="Ex.20.98"
                />
                {errors.paid_price && touched.paid_price && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.paid_price}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="paid_total" className={`${styles.label}`}>
                  Total Amount <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="paid_total"
                  value={values.paid_total}
                  onChange={handleChange}
                  disabled
                  placeholder="Ex. 4000"
                  min={1}
                />
                {errors.paid_total && touched.paid_total && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.paid_total as string}
                  </span>
                )}
              </div>
            </section>

            <br />

            <label
              htmlFor="extra_expenses"
              className={`${styles.label} font-bold text-black`}
            >
              Extra Cost (if applicable)
            </label>
            {/* {values.extra_expenses?.map((expense, index) => (
              <section className="flex gap-3" key={index}>
                <div className="flex w-11/12 gap-4">
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Description</label>
                    <Input
                      type="text"
                      name="description"
                      value={expense.description}
                      placeholder="Ex: Freight Cost"
                      onChange={(e) => handleExtraExpensesChange(index, e)}
                    />
                  </div>
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Amount</label>
                    <Input
                      type="number"
                      name="amount"
                      value={expense.amount}
                      placeholder="Ex: 350.34"
                      onChange={(e) => handleExtraExpensesChange(index, e)}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-4">
                  <button
                    type="button"
                    className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={() => removeExtraExpenses(index)}
                  >
                    -
                  </button>{" "}
                  <button
                    type="button"
                    className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={addExtraExpenses}
                  >
                    +
                  </button>
                </div>
              </section>
            ))} */}

            {values.extra_expenses?.map((expense, index) => (
              <section className="flex gap-3" key={index}>
                <div className="flex w-11/12 gap-4">
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Description</label>
                    <Select
                      id={`description-${index}`}
                      showSearch
                      value={expense.description} // Bind the selected value
                      onChange={(value) =>
                        handleExtraExpensesChange(index, value, "description")
                      } // Update the description field
                      className="w-full"
                      placeholder="Select Parent Cost Code"
                      optionFilterProp="children" // Enables filtering based on option text
                    >
                      <Option value="" label="choose">
                        - - - -
                      </Option>
                      {accountSubSubItems?.data &&
                        accountSubSubItems?.data.map((item, i) => (
                          <Option
                            key={i}
                            value={item?.description} // Set the value as item.id
                            label={`${item.description}`}
                          >
                            {item.description}
                          </Option>
                        ))}
                    </Select>
                  </div>

                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Amount</label>
                    <Input
                      type="number"
                      name="amount"
                      value={expense.amount}
                      placeholder="Ex: 350.34"
                      onChange={(e) =>
                        handleExtraExpensesChange(
                          index,
                          e.target.value,
                          "amount"
                        )
                      }
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 mt-4">
                  <button
                    type="button"
                    className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={() => removeExtraExpenses(index)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={addExtraExpenses}
                  >
                    +
                  </button>
                </div>
              </section>
            ))}

            <br />
            <label
              htmlFor="withholdings"
              className={`${styles.label} font-bold text-black`}
            >
              Witholdings (if applicable)
            </label>

            {values.withholdings?.map((withholding, index) => (
              <section className="flex gap-3" key={index}>
                <div className="flex w-11/12 gap-4">
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Description</label>
                    <Select
                      id={`description-${index}`}
                      showSearch
                      value={withholding.description} // Bind the selected value
                      onChange={(value) =>
                        handleWithholdingsChange(index, value, "description")
                      } // Update the description field
                      className="w-full"
                      placeholder="Select Parent Cost Code E.g Steel"
                      optionFilterProp="children" // Enables filtering based on option text
                    >
                      <Option value="" label="choose">
                        - - - -
                      </Option>
                      {accountSubSubItems?.data &&
                        accountSubSubItems?.data.map((item, i) => (
                          <Option
                            key={i}
                            value={item?.description} // Set the value as item.id
                            label={`${item.description}`}
                          >
                            {item.description}
                          </Option>
                        ))}
                    </Select>
                  </div>

                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Amount</label>
                    <Input
                      type="number"
                      name="amount"
                      value={withholding.amount}
                      placeholder="Ex: 350.34"
                      onChange={(e) =>
                        handleWithholdingsChange(
                          index,
                          e.target.value,
                          "amount"
                        )
                      }
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 mt-4">
                  <button
                    type="button"
                    className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={() => removeWithholdings(index)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={addWithholdings}
                  >
                    +
                  </button>
                </div>
              </section>
            ))}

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

export default CreateOrderPO;
