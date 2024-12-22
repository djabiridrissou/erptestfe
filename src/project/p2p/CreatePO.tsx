import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useFetchStockItemsQuery } from "../../redux/features/inventory/stock";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { PageTitle } from "../../utils/PageTitle";
import { useParams } from "react-router-dom";
import { useNaturalAccountSubSubItemsQuery } from "../../redux/features/accounts/chart_of_accounts";
import { useCreatePOMutation } from "../../redux/features/p2p/procurements";

const schema = Yup.object().shape({
  type: Yup.string().required("PO type is required."),
  parent_cost_item: Yup.string().required("An item is required."),

  quantity: Yup.number()
    .min(1, "Quantity issued must be greater than or equal to 1")
    .required("Quantity issued is required."),
  projected_price: Yup.string().required("Total amount is required."),
});

const CreatePO = ({ setOpen }: any) => {
  PageTitle("Create PO");
  const { id: project_id } = useParams();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [calculatedPrice, setCalculatedPrice] = useState("");

  console.log(selectedProduct);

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

  const { data: accountSubSubItems } = useNaturalAccountSubSubItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "description",
    sortOrder: "asc",
  });

  const [createPO, { data, isSuccess, isLoading, error }] =
    useCreatePOMutation();

  const formik = useFormik({
    initialValues: {
      type: "Expense",
      parent_cost_item: "",
      product_id: "",
      quantity: 1,
      projected_price: calculatedPrice || "",
      project_id: project_id,
      due_date: "",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const payload = {
        items: [
          {
            quantity: values.quantity,
            parent_cost_item: values.parent_cost_item,
            projected_price: Number(values.projected_price),
          },
        ],
        project_id: values.project_id,
        type: values.type,
        // description: values.description,
        due_date: values.due_date,
        currency: "USD",
      };
      try {
        console.log("Sending Data:", payload);
        // Simulate the API call
        await createPO(payload);
        alert("Purchase order created successfully!");
      } catch (error) {
        console.error("Error submitting purchase order:", error);
        alert("Failed to create purchase order.");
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
    const { type, quantity } = formik.values;

    // Calculate the projected price based on the type and quantity
    if (type === "Inventory" && selectedProduct?.average_price && quantity) {
      const newPrice = selectedProduct.average_price * quantity;
      setCalculatedPrice(newPrice.toFixed(2)); // Update the state for the calculated price
    } else {
      setCalculatedPrice(""); // Reset if no calculation needed
    }
  }, [
    formik.values.type,
    formik.values.quantity,
    selectedProduct?.average_price,
  ]);

  // Update `projected_price` dynamically in Formik
  useEffect(() => {
    formik.setFieldValue("projected_price", calculatedPrice);
  }, [calculatedPrice]);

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
            Create PO
          </h1>

          <br />
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="type" className={`${styles.label}`}>
                  Select PO Type <span className="text-[red]">*</span>
                </label>
                <Select
                  id="type"
                  showSearch
                  value={values.type}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      type: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select PO type"
                  optionFilterProp="children"
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  <Option value="Inventory" label="choose">
                    Inventory
                  </Option>
                  <Option value="Expense" label="choose">
                    Expense
                  </Option>
                </Select>
                {errors.type && touched.type && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.type}
                  </span>
                )}
              </div>

              {values.type === "Expense" ? (
                <div className="w-1/2">
                  <label htmlFor="type" className={`${styles.label}`}>
                    Select {values.type} Item{" "}
                    <span className="text-[red]">*</span>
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
                    {accountSubSubItems?.data &&
                      accountSubSubItems?.data.map((item: any, i: number) => (
                        <Option
                          key={i}
                          value={item?.id}
                          label={`${item.description}`}
                        >
                          {item.description}
                        </Option>
                      ))}
                  </Select>
                  {errors.type && touched.type && (
                    <span className="text-red-500 pt-2 block fade-in">
                      {errors.type}
                    </span>
                  )}
                </div>
              ) : (
                <div className="w-1/2">
                  <label htmlFor="product_id" className={`${styles.label}`}>
                    Select {values.type} Item{" "}
                    <span className="text-[red]">*</span>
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
              )}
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
                    {errors.quantity}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="projected_price" className={`${styles.label}`}>
                  Total Amount <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="projected_price"
                  value={values.projected_price}
                  onChange={handleChange}
                  disabled={values.type == "Inventory"}
                  placeholder="Ex. 4000"
                  min={1}
                />
                {errors.projected_price && touched.projected_price && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.projected_price}
                  </span>
                )}
              </div>
            </section>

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

export default CreatePO;
