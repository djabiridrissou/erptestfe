import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { PageTitle } from "../../utils/PageTitle";
import {
  useCreatePOMutation,
  useFetchRFQSuppliersProductsQuery,
  useFetchRFQSuppliersQuery,
} from "../../redux/features/p2p/procurements";
import { useFetchWithholdingsQuery } from "../../redux/features/finance/witholdings";
import { deliveryAddresses } from "@/utils/generalData";

const schema = Yup.object().shape({
  due_date: Yup.date().required("Expected date is required"),
  items: Yup.array()
    .of(
      Yup.object().shape({
        quantity: Yup.number()
          .required("Quantity is required")
          .min(1, "Quantity must be at least 1")
          .typeError("Quantity must be a number"),
      })
    )
    .min(1, "At least one item is required"),
  deliveryAddress: Yup.string().required(
    "Ship To / Deliverey Address is required"
  ),
});

const calculateTotalAmount = (items) => {
  return items.reduce((total, item) => {
    return total + item.quantity * item.paid_price;
  }, 0);
};

const CreateOrderPO = ({ setOpen, refetch, order }: any) => {
  PageTitle("Create PO");

  const [calculatedPrice, setCalculatedPrice] = useState("");
  const [suppliersPOProducts, setSuppliersPOProducts] = useState([]);
  const [isCustomAddress, setIsCustomAddress] = useState(false);


  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const { data: rfqSuppliersData } = useFetchRFQSuppliersQuery({
    po_req_id: order?._id,
  });

  const { data: witholdingsData } = useFetchWithholdingsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
    flag: "",
  });

  const chosenSupplier = order?.rfq_id?.suppliers?.find(
    (supplier) => supplier.choosen === true
  );

  const [createPO, { data, isSuccess, isLoading, error }] =
    useCreatePOMutation();
  const formik = useFormik({
    initialValues: {
      id: order._id || "",
      due_date: "",
      supplier_id: chosenSupplier?.supplier_id || "",
      extra_expenses: [{ description: "", amount: "" }],
      withholdings: [{ id: "", description: "", amount: "" }],
      withholdings_gra: [{ id: "", description: "", amount: "" }],
      items: [] as any,
      deliveryAddress: "Sunyani - Terchire, Plot No. 94, HT-0663-7364 (Terchire Workshop Office)",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const payload = {
        type: "Inventory",
        supplier_id: values.supplier_id,
        id: values.id,
        items: values.items,
        due_date: values.due_date,
        extra_expenses: values.extra_expenses,
        withholdings: values.withholdings,
        taxes: values.withholdings_gra,
        deliveryAddress: values.deliveryAddress,
        // currency: "GHS",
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
        // timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          setOpen(false);
          refetch();
          window.location.reload();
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
    const totalAmount = calculateTotalAmount(values.items);
    setCalculatedPrice(totalAmount);
  }, [values.items]);

  const handleExtraExpensesChange = (index, value, name) => {
    if (name === "description") {
      const selectedItem = witholdingsData?.data.find(
        (item) => item.name === value
      );

      formik.setFieldValue(`extra_expenses[${index}].description`, value);
      formik.setFieldValue(
        `extra_expenses[${index}].id`,
        selectedItem?._id || ""
      );
      formik.setFieldValue(
        `extra_expenses[${index}].amount`,
        (selectedItem?.rate * parseFloat(calculatedPrice)) / 100 || ""
      );
    } else {
      formik.setFieldValue(`extra_expenses[${index}].${name}`, value);
    }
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
    if (name === "description") {
      // Find the corresponding item from witholdingsData
      const selectedItem = witholdingsData?.data.find(
        (item) => item.name === value
      );

      formik.setFieldValue(`withholdings[${index}].description`, value);
      formik.setFieldValue(
        `withholdings[${index}].id`,
        selectedItem?._id || ""
      );
      formik.setFieldValue(
        `withholdings[${index}].amount`,
        (selectedItem?.rate * parseFloat(calculatedPrice)) / 100 || ""
      );
    } else {
      formik.setFieldValue(`withholdings[${index}].${name}`, value);
    }
  };

  const addWithholdings = () => {
    formik.setFieldValue("withholdings", [
      ...formik.values.withholdings,
      { id: "", description: "", amount: "" },
    ]);
  };

  const removeWithholdings = (index) => {
    const updatedWitholdings = formik.values.withholdings.filter(
      (_, i) => i !== index
    );
    formik.setFieldValue("withholdings", updatedWitholdings);
  };

  //witholdings_gra
  const handleWithholdingsGRAChange = (index, value, name) => {
    if (name === "description") {
      // Find the corresponding item from witholdingsData
      const selectedItem = witholdingsData?.data.find(
        (item) => item.name === value
      );

      formik.setFieldValue(`withholdings_gra[${index}].description`, value);
      formik.setFieldValue(
        `withholdings_gra[${index}].id`,
        selectedItem?._id || ""
      );
      formik.setFieldValue(
        `withholdings_gra[${index}].amount`,
        (selectedItem?.rate * parseFloat(calculatedPrice)) / 100 || ""
      );
    } else {
      formik.setFieldValue(`withholdings_gra[${index}].${name}`, value);
    }
  };

  const addWithholdingsGRA = () => {
    formik.setFieldValue("withholdings_gra", [
      ...formik.values.withholdings_gra,
      { id: "", description: "", amount: "" },
    ]);
  };

  const removeWithholdingsGRA = (index) => {
    const updatedWithholdings = formik.values.withholdings_gra.filter(
      (_, i) => i !== index
    );
    formik.setFieldValue("withholdings_gra", updatedWithholdings);
  };

  const { data: suppliersProducts, refetch: refetchProducts } =
    useFetchRFQSuppliersProductsQuery({
      supplier_id: values.supplier_id,
      po_req_id: order?._id,
    });

  // Populate suppliersPOProducts when suppliersProducts is fetched
  useEffect(() => {
    if (suppliersProducts) {
      setSuppliersPOProducts(suppliersProducts?.suppliers || []);
    } else {
      setSuppliersPOProducts([]);
    }
  }, [suppliersProducts]);

  // Update Formik items when suppliersPOProducts is populated
  useEffect(() => {
    if (suppliersPOProducts.length > 0) {
      formik.setFieldValue(
        "items",
        suppliersPOProducts.map((item) => ({
          quantity: item?.quantity,
          paid_price: item?.unit_price || "",
          product_id: item?.product_id?._id || "",
          parent_cost_item_name: item?.product_id?.description || "",
          projected_price: item?.product_id?.average_price,
        }))
      );
    }
  }, [suppliersPOProducts]);

  const handleSupplirsProductChange = (
    index: number,
    value: any,
    name: string
  ) => {
    formik.setFieldValue(`items[${index}].${name}`, value);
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

          <br />
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="">
              <label htmlFor="supplier_id" className={`${styles.label}`}>
                Suppliers <span className="text-[red]">*</span>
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
                {rfqSuppliersData?.data &&
                  rfqSuppliersData?.data.map((item: any, i: number) => (
                    <Option
                      key={i}
                      value={item?.supplierId}
                      label={`${item.name}`}
                    >
                      {item.name} -{" "}
                      <span className="text-red-700 font-bold">
                        ({item.currency})
                      </span>
                    </Option>
                  ))}
              </Select>
              {errors.supplier_id && touched.supplier_id && (
                <span className="text-red-500 pt-2 block fade-in">
                  {errors.supplier_id as string}
                </span>
              )}
            </div>

            {values.items?.map((supplier, index) => (
              <div className="flex flex-col gap-4 border-2 rounded-md p-2">
                <section className="w-full flex gap-4">
                  <div className="w-1/2">
                    <label
                      htmlFor="parent_cost_item_name"
                      className={`${styles.label}`}
                    >
                      Item Name
                    </label>
                    <Input
                      id={`parent_cost_item_name-${index}`}
                      value={supplier.parent_cost_item_name}
                      onChange={(e) =>
                        handleSupplirsProductChange(
                          index,
                          e.target.value,
                          "parent_cost_item_name"
                        )
                      }
                      placeholder="Ex.20.98"
                      disabled
                    />
                  </div>

                  <div className="w-1/2">
                    <label className="font-medium">
                      Quotation Unit Price <span className="text-[red]">*</span>
                    </label>
                    <Input
                      id={`paid_price-${index}`}
                      type="number"
                      name="paid_price"
                      value={supplier.paid_price}
                      placeholder="Ex: 30.34"
                      onChange={(e) =>
                        handleSupplirsProductChange(
                          index,
                          e.target.value,
                          "paid_price"
                        )
                      }
                      disabled
                    />
                  </div>
                </section>
                <section className="w-full flex gap-4">
                  <div className="w-1/2">
                    <label htmlFor="quantity" className={`${styles.label}`}>
                      PO Quantity <span className="text-[red]">*</span>
                    </label>
                    <Input
                      type="number"
                      id={`quantity-${index}`}
                      value={supplier.quantity}
                      onChange={(e) =>
                        handleSupplirsProductChange(
                          index,
                          e.target.value,
                          "quantity"
                        )
                      }
                      placeholder="Ex. 5"
                      min={1}
                    />
                    {errors.items?.[index]?.quantity &&
                      touched.items?.[index]?.quantity && (
                        <span className="text-red-500 pt-2 block fade-in">
                          {errors.items[index].quantity}
                        </span>
                      )}
                  </div>
                  <div className="w-1/2">
                    <label htmlFor="paid_price" className={`${styles.label}`}>
                      Total Amount <span className="text-[red]">*</span>
                    </label>
                    <Input
                      type="number"
                      id={`paid_total-${index}`}
                      value={supplier.quantity * supplier.paid_price}
                      onChange={(e) =>
                        handleSupplirsProductChange(
                          index,
                          e.target.value,
                          "paid_total"
                        )
                      }
                      disabled
                      placeholder="Ex. 4000"
                      min={1}
                    />
                  </div>
                </section>
              </div>
            ))}

            <section className="flex justify-between gap-6">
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
              <div className="w-1/2 hidden">
                <label htmlFor="deliveryAddress" className={`${styles.label}`}>
                  Delivery Address / Ship To
                </label>
                <Input
                  type="text"
                  id="deliveryAddress"
                  value={values.deliveryAddress}
                  onChange={handleChange}
                  placeholder="Ex. City Galleria Mall, 4th Fl-T15,Spintex Rd Accra, Gl-152-5922"
                />
                {errors.deliveryAddress && touched.deliveryAddress && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.deliveryAddress}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label htmlFor="deliveryAddress" className={styles.label}>
                  Delivery Address / Ship To
                </label>

                <Select
                  id="deliveryAddress"
                  showSearch
                  placeholder="Select or type an address"
                  value={
                    deliveryAddresses.find(
                      (opt) => opt.value === values.deliveryAddress
                    )
                      ? values.deliveryAddress
                      : "Other"
                  }
                  onChange={(value) => {
                    if (value === "Other") {
                      setIsCustomAddress(true);
                      formik.setFieldValue("deliveryAddress", "");
                    } else {
                      setIsCustomAddress(false);
                      formik.setFieldValue("deliveryAddress", value);
                    }
                  }}
                  options={deliveryAddresses}
                  style={{ width: "100%" }}
                />

                {isCustomAddress && (
                  <Input
                    name="deliveryAddress"
                    className="mt-2"
                    placeholder="Enter custom delivery address"
                    value={values.deliveryAddress}
                    onChange={handleChange}
                  />
                )}

                {errors.deliveryAddress && touched.deliveryAddress && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.deliveryAddress}
                  </span>
                )}
              </div>
            </section>

            {/* <section className="flex justify-between gap-6">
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
              </div>
            </section> */}

            <br />

            <div className="hidden">
              <label
                htmlFor="extra_expenses"
                className={`${styles.label} font-bold text-black`}
              >
                Extra Cost (if applicable)
              </label>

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
                        {witholdingsData?.data &&
                          witholdingsData.data
                            .filter((item) => item.flag === "Extra")
                            .map((item, i) => (
                              <Option
                                key={i}
                                value={item.name}
                                label={item.name}
                              >
                                {item.name}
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
                      hidden={index == 0}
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
                GRA Tax Withholding (if applicable)
              </label>

              {values.withholdings_gra?.map((withholding, index) => (
                <section className="flex gap-3" key={index}>
                  <div className="flex w-11/12 gap-4">
                    <div className="w-1/2">
                      <label className={`${styles.label}`}>Description</label>
                      <Select
                        id={`description-${index}`}
                        showSearch
                        value={withholding.description} // Bind the selected value
                        onChange={(value) =>
                          handleWithholdingsGRAChange(
                            index,
                            value,
                            "description"
                          )
                        } // Update the description field
                        className="w-full"
                        placeholder="Select Parent Cost Code E.g Steel"
                        optionFilterProp="children" // Enables filtering based on option text
                      >
                        <Option value="" label="choose">
                          - - - -
                        </Option>
                        {witholdingsData?.data &&
                          witholdingsData.data
                            .filter((item) => item.flag === "GRA")
                            .map((item, i) => (
                              <Option
                                key={i}
                                value={item.name}
                                label={item.name}
                              >
                                {item.name}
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
                          handleWithholdingsGRAChange(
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
                      hidden={index == 0}
                      className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                      onClick={() => removeWithholdingsGRA(index)}
                    >
                      -
                    </button>
                    <button
                      type="button"
                      className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                      onClick={addWithholdingsGRA}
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
                Internal Withholding (if applicable)
              </label>

              {values.withholdings?.map((withholding, index) => (
                <section className="flex gap-3" key={index}>
                  <div className="flex w-11/12 gap-4">
                    <div className="w-1/2">
                      <label className={`${styles.label}`}>Description</label>
                      <Select
                        id={`description-${index}`}
                        showSearch
                        value={withholding.description}
                        onChange={(value) =>
                          handleWithholdingsChange(index, value, "description")
                        }
                        className="w-full"
                        placeholder="Select Parent Cost Code E.g Steel"
                        optionFilterProp="children"
                      >
                        <Option value="" label="choose">
                          - - - -
                        </Option>
                        {witholdingsData?.data &&
                          witholdingsData.data
                            .filter((item) => item.flag === "Internal")
                            .map((item, i) => (
                              <Option
                                key={i}
                                value={item.name}
                                label={item.name}
                              >
                                {item.name}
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
                      hidden={index == 0}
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
            </div>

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
