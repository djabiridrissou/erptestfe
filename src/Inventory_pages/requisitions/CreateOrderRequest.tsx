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
import { useProjectsListQuery } from "../../redux/features/finance/projects";
import { units } from "../../utils/generalData";
import TextArea from "antd/es/input/TextArea";
import { useCreatePurchaseRequestMutation } from "../../redux/features/catalog/requisitons";

const schema = Yup.object().shape({
  type: Yup.string().required("PO type is required."),
  parent_cost_item: Yup.string().required("An item is required."),
  quantity: Yup.number()
    .min(1, "Quantity issued must be greater than or equal to 1")
    .required("Quantity issued is required."),

  average_price: Yup.string().required("Unit price is required."),
  projected_price: Yup.string().required("Estimated cost is required."),
  unit_of_measure: Yup.string().required("Unit of measure is required."),
  due_date: Yup.date().required("Expected date is required"),
  work_front: Yup.string().required(
    "Please select the project associated with this purchase request."
  ),

  doc: Yup.mixed()
    .optional()
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, or .png file",
      (value: any) => {
        if (!value) return true;
        return (
          value &&
          ["application/pdf", "image/jpeg", "image/png"].includes(value.type)
        );
      }
    ),
});

const CreateOrderRequest = ({ setOpen }: any) => {
  PageTitle("Create Order Request");
  const { id: project_id } = useParams();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [calculatedPrice, setCalculatedPrice] = useState("");
  const [calculatedUnitPrice, setCalculatedUnitPrice] = useState("");
  const [unitOfmeasure, setUnitOfMeasure] = useState("");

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

  const [createRequest, { data, isSuccess, isLoading, error }] =
    useCreatePurchaseRequestMutation();

  const formik = useFormik({
    initialValues: {
      type: "Inventory",
      reason: "",
      parent_cost_item: "",
      average_price: calculatedUnitPrice || "",
      unit_of_measure: "",
      work_front: "",
      priority_level: "Normal",
      doc: "",
      quantity: 1,
      projected_price: calculatedPrice || "",
      project_id: project_id,
      due_date: "",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      console.log("docs", values.doc);
      const payload = {
        items: [
          {
            quantity: values.quantity,
            parent_cost_item: values.parent_cost_item,
            projected_price: Number(values.average_price),
          },
        ],
        type: values.type,
        due_date: values.due_date,
        description: values.reason,
        project_id: values.work_front,
        priority: values.priority_level,
        doc: values.doc,

        // currency: "USD",
      };
      Swal.fire({
        title: "Submit Purchase Request?",
        text: "You are about to request order item(s). This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, submit the request",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await createRequest(payload);
        }
      });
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

  const {
    errors,
    touched,
    values,
    setValues,
    setFieldValue,
    handleChange,
    handleSubmit,
  } = formik;

  useEffect(() => {
    const { type, quantity } = formik.values;

    if (selectedProduct) {
      setCalculatedUnitPrice(selectedProduct.average_price);
      setUnitOfMeasure(selectedProduct.unit_of_measure);
    } else {
      setCalculatedUnitPrice("");
      setUnitOfMeasure("");
    }

    // Calculate the projected price based on the type and quantity
    if (type === "Inventory" && selectedProduct?.average_price && quantity) {
      const newPrice = selectedProduct.average_price * quantity;
      setCalculatedPrice(newPrice.toFixed(2));
    } else {
      setCalculatedPrice(""); // Reset if no calculation needed
    }
  }, [
    formik.values.type,
    formik.values.quantity,
    selectedProduct?.average_price,
    selectedProduct,
  ]);

  // Update `projected_price` dynamically in Formik
  useEffect(() => {
    formik.setFieldValue("projected_price", calculatedPrice);
    formik.setFieldValue("average_price", calculatedUnitPrice);
    formik.setFieldValue("unit_of_measure", unitOfmeasure);
  }, [calculatedPrice, calculatedUnitPrice, selectedProduct]);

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
          <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
            Create Order Request
          </h1>
          <br />
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between">
              <div className="w-full">
                <label htmlFor="type" className={`${styles.label}`}>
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
                        label={`${item.description} - ${item.code}`}
                        className={`${
                          item.project_code == "JPROJ-001" && "!hiddens"
                        }`}
                      >
                        {item.project_code == "JPROJ-001"
                          ? "Global Inventory"
                          : `${item.description} - ${item.project_code}`}
                      </Option>
                    ))}
                </Select>
                {errors.work_front && touched.work_front && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.work_front}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="product_id" className={`${styles.label}`}>
                  Select Order Item <span className="text-[red]">*</span>
                </label>
                <Select
                  id="parent_cost_item"
                  showSearch
                  value={values.parent_cost_item}
                  onChange={(value) => {
                    const selectedItem = stockInventoryData?.data.find(
                      (item) => item._id === value
                    );

                    setValues((prev) => ({
                      ...prev,
                      parent_cost_item: value,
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
                        {item.code} - {item.description}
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
                <label htmlFor="quantity" className={`${styles.label}`}>
                  Quantity Required<span className="text-[red]">*</span>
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
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="average_price" className={`${styles.label}`}>
                  Average Unit Price ($) <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="average_price"
                  value={values.average_price}
                  onChange={handleChange}
                  disabled
                  placeholder="Ex.20.98"
                />
                {errors.average_price && touched.average_price && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.average_price}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="projected_price" className={`${styles.label}`}>
                  Estimated Cost <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="projected_price"
                  value={values.projected_price}
                  onChange={handleChange}
                  disabled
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
                <label htmlFor="unit" className={`${styles.label}`}>
                  Unit of Measure <span className="text-[red]">*</span>
                </label>
                <Select
                  id="unit_of_measure"
                  showSearch
                  disabled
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
                    <Option
                      key={unit.value}
                      value={unit.label}
                      label={unit.label}
                    >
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

              <div className="w-1/2">
                <label htmlFor="due_date" className={styles.label}>
                  Due / Expected Date <span className="text-[red]">*</span>
                </label>
                <input
                  type="date"
                  id="due_date"
                  className={`${styles.input} !py-[2px] !mt-0 text-[#6c757d] ${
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
                <label htmlFor="Priority Level" className={`${styles.label}`}>
                  Priority Level
                </label>
                <Select
                  id="priority_level"
                  showSearch
                  value={values.priority_level}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      priority_level: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select Priority Level"
                  optionFilterProp="children"
                >
                  {/* <Option value="" label="choose">
                    - - - -
                  </Option> */}
                  <Option value="Normal" label="choose">
                    Normal
                  </Option>
                  <Option value="Urgent" label="choose">
                    Urgent
                  </Option>
                  <Option value="Critical" label="choose">
                    Critical
                  </Option>
                </Select>
                {errors.priority_level && touched.priority_level && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.priority_level}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label htmlFor="doc" className={`${styles.label}`}>
                  Supporting Document (pdf/image)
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
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="reason" className={`${styles.label}`}>
                  Reason/Justification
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
              </div>

              <div className="w-1/2 hidden">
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
                        label={`${item.description} - ${item.code} `}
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

export default CreateOrderRequest;
