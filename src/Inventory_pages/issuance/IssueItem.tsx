import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useNaturalAccountSubSubItemsQuery } from "../../redux/features/accounts/chart_of_accounts";
import { units } from "../../utils/generalData";
import { useEmployeeFullListQuery } from "../../redux/features/employee/employeeApi";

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

const IssueItem = ({ setOpen }: any) => {
  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    // Check if the click occurred outside the Box
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const { data: employeeList } = useEmployeeFullListQuery({});

  const { data: accountSubSubItems } = useNaturalAccountSubSubItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "description",
    sortOrder: "asc",
  });

  const formik = useFormik({
    initialValues: {
      issue_to: "",
      parent_cost_item: "",
      code: "",
      pat_number: "",
      description: "",
      category: "",
      specifications: "",
      unit_of_measure: "",
      measure: "",
      reorder_level: "",
      maximum_stock_level: "",
      in_stock: 0,
      stock_location: "",
      average_price: "",
    },
    validationSchema: schema,
    onSubmit: async () => {
      //   await createProduct(values);
    },
  });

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
            Issue an Item
          </h1>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="parent_cost_item" className={`${styles.label}`}>
                  Parent Cost Code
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
                  <Option value="Equipments" label="Equipments">
                    Equipments
                  </Option>
                  <Option value="Tools" label="Tools">
                    Tools
                  </Option>
                  <Option value="Materials" label="Materials">
                    Materials
                  </Option>
                  <Option value="Consumables" label="Consumables">
                    Consumables
                  </Option>
                  <Option value="Expense" label="Expense">
                    Expense
                  </Option>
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
                <label
                  htmlFor="maximum_stock_level"
                  className={`${styles.label}`}
                >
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
                <label htmlFor="stock_location" className={`${styles.label}`}>
                  Stock Location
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
                        {employee.staff_id} - {employee.firstname}{" "}
                        {employee.lastname}
                      </Option>
                    ))}
                </Select>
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

export default IssueItem;
