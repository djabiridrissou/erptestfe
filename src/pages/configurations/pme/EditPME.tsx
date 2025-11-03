import { styles } from "../../../styles";
import { Select } from "antd";
const { Option } = Select;
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect, useState, useMemo } from "react";
import {
  usePmeUpdateMutation,
  usePmeFullListQuery,
} from "../../../redux/features/configurations/pmeApi";
import { useEmployeeFullListQuery } from "../../../redux/features/employee/employeeApi";
import { useFetchExchageRatessQuery } from "../../../redux/features/finance/exchange_rate";
import Swal from "sweetalert2";
import { capitalizeFirstLetter } from "../../../utils/helperFunction";

const schema = Yup.object().shape({
  name: Yup.string().required("PME name is required"),
  level: Yup.string().required("Level is required"),
  type: Yup.string().required("Type is required"),
  from_date: Yup.date().nullable().typeError("Invalid date format"),
  to_date: Yup.date()
    .nullable()
    .min(Yup.ref("from_date"), "End date cannot be earlier than the start date")
    .typeError("Invalid date format"),
});

// Assuming your Edit component is named EditPME
const EditPME = ({ setOpen, refetch, itemData }: any) => {
  const [allowance_perc_allowances_ids, setAllowance_perc_allowances_ids] =
    useState(itemData?.allowance_perc_allowances_ids || []);
  const [deduction_perc_allowances_ids, setDeduction_perc_allowances_ids] =
    useState(itemData?.deduction_perc_allowances_ids || []);
  const [employees, setEmployees] = useState(itemData?.users || []);

  const [pmeUpdate, { data, isSuccess, isLoading, error }] =
    usePmeUpdateMutation();
  const { data: employeeList } = useEmployeeFullListQuery({});
  const { data: allowancesList } = usePmeFullListQuery({});

  const { data: ratesData } = useFetchExchageRatessQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "",
    sortOrder: "",
  });

  const usdToGhsRate = useMemo(() => {
    if (!ratesData || !ratesData.data) return null;
    const rateObject = ratesData.data.find(
      (rate: any) => rate.from === "USD" && rate.to === "GHS"
    );
    return rateObject ? rateObject.rate : null;
  }, [ratesData]);

  const formik = useFormik({
    initialValues: {
      name: itemData?.name ?? "",
      level: itemData?.level ?? "",
      type: itemData?.type ?? "",
      from_date: itemData?.from_date
        ? new Date(itemData.from_date).toISOString().split("T")[0]
        : "",
      to_date: itemData?.to_date
        ? new Date(itemData.to_date).toISOString().split("T")[0]
        : "",
      users: employees,
      allowance_uom: itemData?.allowance_uom ?? "",
      allowance_amount: itemData?.allowance_amount ?? "", // GHS
      allowance_amount_usd: itemData?.allowance_amount_usd ?? "", // USD
      allowance_percentage: itemData?.allowance_percentage ?? "",
      allowance_percentage_to: itemData?.allowance_percentage_to ?? "",
      daily_allowance_amount: itemData?.daily_allowance_amount ?? "", // GHS
      daily_allowance_amount_usd: itemData?.daily_allowance_amount_usd ?? "", // USD
      deduction_uom: itemData?.deduction_uom ?? "",
      deduction_amount: itemData?.deduction_amount ?? "", // GHS
      deduction_amount_usd: itemData?.deduction_amount_usd ?? "", // USD
      deduction_percentage: itemData?.deduction_percentage ?? "",
      deduction_percentage_to: itemData?.deduction_percentage_to ?? "",
      deduction_category: itemData?.deduction_category ?? "",
      bonus_amount: itemData?.bonus_amount ?? "", // GHS
      bonus_amount_usd: itemData?.bonus_amount_usd ?? "", // USD
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      await pmeUpdate({
        idToEdit: itemData._id, // Important for update mutation
        ...values, // Send all values
        users: employees,
        allowance_perc_allowances_ids,
        deduction_perc_allowances_ids,
      });
    },
  });

  const { errors, touched, values, handleChange, handleSubmit, setFieldValue } =
    formik;

  // Effect to populate initial USD values from itemData once the exchange rate is loaded
  useEffect(() => {
    if (usdToGhsRate && itemData) {
      const fieldsToConvert = [
        "allowance_amount",
        "deduction_amount",
        "bonus_amount",
        "daily_allowance_amount",
      ];

      fieldsToConvert.forEach((field) => {
        const ghsValue = parseFloat(itemData[field]) || 0;
        if (ghsValue > 0) {
          // Only convert if there is a value
          setFieldValue(`${field}_usd`, (ghsValue / usdToGhsRate).toFixed(2));
        }
      });
    }
  }, [usdToGhsRate, itemData, setFieldValue]);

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
          refetch();
          setOpen(false);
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

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    const numericValue = parseFloat(value) || 0;
    setFieldValue(id, value);

    if (usdToGhsRate) {
      const ghsValue = (numericValue * usdToGhsRate).toFixed(2);
      const usdValue = (numericValue / usdToGhsRate).toFixed(2);
      switch (id) {
        case "allowance_amount":
          setFieldValue("allowance_amount_usd", usdValue);
          break;
        case "allowance_amount_usd":
          setFieldValue("allowance_amount", ghsValue);
          break;
        case "deduction_amount":
          setFieldValue("deduction_amount_usd", usdValue);
          break;
        case "deduction_amount_usd":
          setFieldValue("deduction_amount", ghsValue);
          break;
        case "bonus_amount":
          setFieldValue("bonus_amount_usd", usdValue);
          break;
        case "bonus_amount_usd":
          setFieldValue("bonus_amount", ghsValue);
          break;
        case "daily_allowance_amount":
          setFieldValue("daily_allowance_amount_usd", usdValue);
          break;
        case "daily_allowance_amount_usd":
          setFieldValue("daily_allowance_amount", ghsValue);
          break;
        default:
          break;
      }
    }
  };

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* PME Details */}
        <div>
          <label htmlFor="name" className={`${styles.label}`}>
            PME's Name
          </label>
          <input
            type="text"
            id="name"
            value={values.name}
            onChange={handleChange}
            placeholder="Enter PME Name"
            className={`${styles.input} disabled:bg-gray-200`}
            disabled
          />
          {errors.name && touched.name && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.name as string}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="level" className={`${styles.label}`}>
            Select Level
          </label>
          <select
            name="level"
            id="level"
            value={values.level}
            onChange={handleChange}
            className={`${styles.input} disabled:bg-gray-200`}
            disabled
          >
            <option value="">------</option>
            <option value="General">General</option>
            <option value="Personal">Personal</option>
          </select>
          {errors.level && touched.level && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.level as string}
            </span>
          )}
        </div>

        {/* Conditional Fields for Personal Level */}
        {values.level === "Personal" && (
          <>
            <div>
              <label htmlFor="level" className={`${styles.label}`}>
                Select Employees
              </label>
              <Select
                mode="multiple"
                showSearch
                id="employees"
                style={{ width: "100%" }}
                placeholder="Choose..."
                value={employees}
                optionFilterProp="label"
                filterOption={(input, option) =>
                  (option?.label as string)
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                onChange={(selectedOptions: any) => {
                  if (selectedOptions.includes("")) {
                    // If "Select All" is selected, set employees to all options including "Select All"
                    setEmployees(
                      employeeList
                        .map((employee: any) => employee.id)
                        .concat("")
                    );
                  } else {
                    // Update the state with the selected options
                    setEmployees(selectedOptions);
                  }
                }}
              >
                {/* "Select All" option */}
                <Option value="" label="Select All">
                  Select All
                </Option>

                {/* Employee options */}
                {employeeList &&
                  employeeList.map((employee: any, i: number) => (
                    <Option
                      key={i}
                      value={employee.id}
                      label={`${employee.staff_id} - ${employee.firstname} ${employee.lastname}`} // Set label for search
                    >
                      {employee.staff_id} - {employee.firstname}{" "}
                      {employee.lastname}
                    </Option>
                  ))}
              </Select>
            </div>
            <div className="flex justify-between">
              <div className="w-[45%]">
                <label htmlFor="fromDate" className={`${styles.label}`}>
                  From
                </label>
                <input
                  type="date"
                  name="from_date"
                  id="from_date"
                  value={values.from_date}
                  onChange={handleChange}
                  className={styles.input}
                />
                {errors.from_date && touched.from_date && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.from_date}
                  </span>
                )}
              </div>
              <div className="w-[45%]">
                <label htmlFor="toDate" className={`${styles.label} `}>
                  To
                </label>
                <input
                  type="date"
                  name="to_date"
                  id="to_date"
                  value={values.to_date}
                  onChange={handleChange}
                  className={`${styles.input}`}
                />
                {errors.to_date && touched.to_date && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.to_date}
                  </span>
                )}
              </div>
            </div>
          </>
        )}

        {/* PME Type */}
        <div>
          <label htmlFor="type" className={`${styles.label}`}>
            Select Type
          </label>
          <select
            name="type"
            id="type"
            value={values.type}
            onChange={handleChange}
            className={`${styles.input} disabled:bg-gray-200`}
            disabled
          >
            <option value="">------</option>
            <option value="allowance">Allowance</option>
            <option value="daily_allowance">
              Daily Allowance (Only Applicable to Clock-In Staff)
            </option>
            <option value="deduction">Deduction</option>
            <option value="bonus">Bonus</option>
          </select>
          {errors.type && touched.type && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.type as string}
            </span>
          )}
        </div>

        {/* Rate Display */}
        {usdToGhsRate && (
          <div className="text-sm text-gray-500 text-center py-2 border-y">
            Using rate: 1 USD = {usdToGhsRate} GHS
          </div>
        )}

        {/* --- DYNAMIC FIELDS BASED ON TYPE --- */}

        {/* ALLOWANCE FIELDS */}
        {values.type === "allowance" && (
          <>
            <div>
              <label htmlFor="allowance_uom" className={`${styles.label}`}>
                Select Allowance Type
              </label>
              <select
                name="allowance_uom"
                id="allowance_uom"
                value={values.allowance_uom}
                onChange={handleChange}
                className={`${styles.input} disabled:bg-gray-200`}
                disabled
              >
                <option value="">------</option>
                <option value="amount">Amount</option>
                <option value="percentage">Percentage</option>
              </select>
            </div>

            {values.allowance_uom === "amount" && (
              <div className="flex gap-4">
                <div className="w-1/2">
                  <label
                    htmlFor="allowance_amount"
                    className={`${styles.label}`}
                  >
                    Allowance Amount (GHS - Base)
                  </label>
                  <input
                    type="number"
                    id="allowance_amount"
                    value={values.allowance_amount}
                    onChange={handleCurrencyChange}
                    placeholder="Enter Amount in GHS"
                    className={`${styles.input} disabled:bg-gray-200`}
                    disabled
                  />
                </div>
                <div className="w-1/2">
                  <label
                    htmlFor="allowance_amount_usd"
                    className={`${styles.label}`}
                  >
                    Allowance Amount (USD)
                  </label>
                  <input
                    type="number"
                    id="allowance_amount_usd"
                    value={values.allowance_amount_usd}
                    onChange={handleCurrencyChange}
                    className={`${styles.input} disabled:bg-gray-200 ${
                      !usdToGhsRate ? "bg-gray-100 cursor-not-allowed" : ""
                    }`}
                    placeholder="Enter Amount in USD"
                    disabled
                  />
                </div>
              </div>
            )}
            {values.allowance_uom === "percentage" && (
              <>
                <div>
                  <label
                    htmlFor="allowance_percentage"
                    className={`${styles.label}`}
                  >
                    Allowance Percentage
                  </label>
                  <input
                    type="number"
                    id="allowance_percentage"
                    value={values.allowance_percentage}
                    max={100}
                    onChange={handleChange}
                    placeholder="Enter Allowance Percentage"
                    className={`${styles.input} disabled:bg-gray-200`}
                    disabled
                  />
                </div>
                <div>
                  <label
                    htmlFor="allowance_percentage_to"
                    className={`${styles.label}`}
                  >
                    Apply to
                  </label>
                  <select
                    name="allowance_percentage_to"
                    id="allowance_percentage_to"
                    value={values.allowance_percentage_to}
                    onChange={handleChange}
                    className={`${styles.input} disabled:bg-gray-200`}
                    disabled
                  >
                    <option value="">------</option>
                    <option value="salary">Basic Salary</option>
                    <option value="allowances">Allowances</option>
                  </select>
                </div>
              </>
            )}
            {values.allowance_percentage_to === "allowances" && (
              <>
                <div>
                  <label htmlFor="allowance_perc_allowances_ids">
                    Select Allowances
                  </label>
                  <Select
                    mode="multiple"
                    id="allowance_perc_allowances_ids"
                    style={{ width: "100%" }}
                    placeholder="Choose..."
                    value={allowance_perc_allowances_ids}
                    onChange={(selectedOptions) =>
                      setAllowance_perc_allowances_ids(selectedOptions)
                    }
                  >
                    {/* <Option value="">s</Option> */}
                    {allowancesList &&
                      allowancesList.data !== null &&
                      allowancesList.data
                        .filter(
                          (allowance: any) => allowance.type === "allowance"
                        )
                        .map((allowance: any) => (
                          <Option key={allowance._id} value={allowance._id}>
                            {allowance.name}
                          </Option>
                        ))}
                  </Select>
                </div>
              </>
            )}
          </>
        )}

        {/* DEDUCTION FIELDS */}
        {values.type === "deduction" && (
          <>
            <div>
              <label htmlFor="deduction_uom" className={`${styles.label}`}>
                Select Deduction Type
              </label>
              <select
                name="deduction_uom"
                id="deduction_uom"
                value={values.deduction_uom}
                onChange={handleChange}
                className={`${styles.input} disabled:bg-gray-200`}
                disabled
              >
                <option value="">------</option>
                <option value="amount">Amount</option>
                <option value="percentage">Percentage</option>
              </select>
            </div>

            <div>
              <label htmlFor="deduction_category" className={`${styles.label}`}>
                Select Deduction Category
              </label>
              <select
                name="deduction_category"
                id="deduction_category"
                value={values.deduction_category}
                onChange={handleChange}
                className={`${styles.input} disabled:bg-gray-200`}
                disabled
              >
                <option value="">------</option>
                <option value="other">Other</option>
                <option value="tier_3">Tier 3</option>
                <option value="welfare">Welfare</option>
              </select>
            </div>

            {values.deduction_uom === "amount" && (
              <div className="flex gap-4">
                <div className="w-1/2">
                  <label
                    htmlFor="deduction_amount"
                    className={`${styles.label}`}
                  >
                    Deduction Amount (GHS - Base)
                  </label>
                  <input
                    type="number"
                    id="deduction_amount"
                    value={values.deduction_amount}
                    onChange={handleCurrencyChange}
                    placeholder="Enter Amount in GHS"
                    className={`${styles.input} disabled:bg-gray-200`}
                    disabled
                  />
                </div>
                <div className="w-1/2">
                  <label
                    htmlFor="deduction_amount_usd"
                    className={`${styles.label}`}
                  >
                    Deduction Amount (USD)
                  </label>
                  <input
                    type="number"
                    id="deduction_amount_usd"
                    value={values.deduction_amount_usd}
                    onChange={handleCurrencyChange}
                    className={`${styles.input} disabled:bg-gray-200 ${
                      !usdToGhsRate ? "bg-gray-100 cursor-not-allowed" : ""
                    }`}
                    placeholder="Enter Amount in USD"
                    disabled
                  />
                </div>
              </div>
            )}

            {values.deduction_uom === "percentage" && (
              <>
                <div>
                  <label
                    htmlFor="deduction_percentage"
                    className={`${styles.label}`}
                  >
                    Deduction Percentage
                  </label>
                  <input
                    type="number"
                    id="deduction_percentage"
                    value={values.deduction_percentage}
                    max={100}
                    onChange={handleChange}
                    placeholder="Enter Deduction Percentage"
                    className={`${styles.input} disabled:bg-gray-200`}
                    disabled
                  />
                </div>
                <div>
                  <label
                    htmlFor="deduction_percentage_to"
                    className={`${styles.label}`}
                  >
                    Apply to
                  </label>
                  <select
                    name="deduction_percentage_to"
                    id="deduction_percentage_to"
                    value={values.deduction_percentage_to}
                    onChange={handleChange}
                    className={`${styles.input} disabled:bg-gray-200`}
                    disabled
                  >
                    <option value="">------</option>
                    <option value="salary">Basic Salary</option>
                    <option value="gross">Gross Salary</option>
                    <option value="allowances">Allowances</option>
                  </select>
                </div>

                {values.deduction_percentage_to === "allowances" && (
                  <>
                    <div>
                      <label htmlFor="allowance_perc_allowances_ids">
                        Select Allowances
                      </label>
                      <Select
                        mode="multiple"
                        id="deduction_perc_allowances_ids"
                        style={{ width: "100%" }}
                        placeholder="Choose..."
                        value={deduction_perc_allowances_ids}
                        onChange={(selectedOptions) =>
                          setDeduction_perc_allowances_ids(selectedOptions)
                        }
                        disabled
                      >
                        {/* <Option value="">s</Option> */}
                        {allowancesList &&
                          allowancesList.data !== null &&
                          allowancesList.data
                            .filter(
                              (allowance: any) => allowance.type === "allowance"
                            )
                            .map((allowance: any) => (
                              <Option key={allowance._id} value={allowance._id}>
                                {allowance.name}
                              </Option>
                            ))}
                      </Select>
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}

        {/* BONUS FIELDS */}
        {values.type === "bonus" && (
          <div className="flex gap-4">
            <div className="w-1/2">
              <label htmlFor="bonus_amount" className={`${styles.label}`}>
                Bonus Amount (GHS - Base)
              </label>
              <input
                type="number"
                id="bonus_amount"
                value={values.bonus_amount}
                onChange={handleCurrencyChange}
                placeholder="Enter Amount in GHS"
                className={`${styles.input} disabled:bg-gray-200`}
                disabled
              />
            </div>
            <div className="w-1/2">
              <label htmlFor="bonus_amount_usd" className={`${styles.label}`}>
                Bonus Amount (USD)
              </label>
              <input
                type="number"
                id="bonus_amount_usd"
                value={values.bonus_amount_usd}
                onChange={handleCurrencyChange}
                className={`${styles.input} disabled:bg-gray-200${
                  !usdToGhsRate ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                placeholder="Enter Amount in USD"
                disabled
              />
            </div>
          </div>
        )}

        {/* DAILY ALLOWANCE FIELDS */}
        {values.type === "daily_allowance" && (
          <div className="flex gap-4">
            <div className="w-1/2">
              <label
                htmlFor="daily_allowance_amount"
                className={`${styles.label}`}
              >
                Daily Allowance (GHS - Base)
              </label>
              <input
                type="number"
                id="daily_allowance_amount"
                value={values.daily_allowance_amount}
                onChange={handleCurrencyChange}
                className={`${styles.input} disabled:bg-gray-200`}
                placeholder="Enter Amount in GHS"
                // disabled={values.level === "General"}
                disabled
              />
            </div>
            <div className="w-1/2">
              <label
                htmlFor="daily_allowance_amount_usd"
                className={`${styles.label}`}
              >
                Daily Allowance (USD)
              </label>
              <input
                type="number"
                id="daily_allowance_amount_usd"
                value={values.daily_allowance_amount_usd}
                onChange={handleCurrencyChange}
                className={`${styles.input} disabled:bg-gray-200 ${
                  !usdToGhsRate ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                placeholder="Enter Amount in USD"
                // disabled={values.level === "General" || !usdToGhsRate}
                disabled
              />
            </div>
          </div>
        )}
        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn}`}
            disabled={isLoading}
          >
            {isLoading ? "Please wait" : "Update"}
          </button>
        </div>
        <br />
      </form>
    </div>
  );
};

export default EditPME;

// const EditPMEs = ({ setOpen, itemData, refetch }: any) => {
//   const [allowance_perc_allowances_ids, setAllowance_perc_allowances_ids] =
//     useState(itemData?.allowance_perc_allowances_ids || []);
//   const [deduction_perc_allowances_ids, setDeduction_perc_allowances_ids] =
//     useState(itemData?.deduction_perc_allowances_ids || []);

//   const [employees, setEmployees] = useState(itemData?.users || []);

//   const [pmeUpdate, { data, isSuccess, isLoading, error }] =
//     usePmeUpdateMutation();

//   const { data: employeeList } = useEmployeeFullListQuery({});
//   const { data: allowancesList } = usePmeFullListQuery({});

//   const formik = useFormik({
//     initialValues: {
//       name: (itemData?.name as string) || "",
//       level: itemData?.level
//         ? (capitalizeFirstLetter(itemData?.level) as string)
//         : "",
//       type: (itemData?.type as string) || "",
//       from_date: (itemData?.from_date?.substring(0, 10) as string) || "",
//       to_date: (itemData?.to_date?.substring(0, 10) as string) || "",
//       allowance_uom: (itemData?.allowance_uom as string) || "",
//       allowance_amount: (itemData?.allowance_amount as string) || "",
//       allowance_percentage: (itemData?.allowance_percentage as string) || "",
//       allowance_percentage_to:
//         (itemData?.allowance_percentage_to as string) || "",
//       // allowance_perc_allowances_ids: [],
//       deduction_uom: (itemData?.deduction_uom as string) || "",
//       deduction_amount: (itemData?.deduction_amount as string) || "",
//       deduction_percentage: (itemData?.deduction_percentage as string) || "",
//       deduction_percentage_to:
//         (itemData?.deduction_percentage_to as string) || "",
//       deduction_category: (itemData?.deduction_category as string) || "",
//       // deduction_perc_allowances_ids: "",
//       bonus_amount: (itemData?.bonus_amount as string) || "",
//       daily_allowance_amount:
//         (itemData?.daily_allowance_amount as string) || "",
//     },
//     validationSchema: schema,
//     onSubmit: async ({
//       name,
//       level,
//       type,
//       from_date,
//       to_date,
//       allowance_uom,
//       allowance_amount,
//       allowance_percentage,
//       allowance_percentage_to,
//       deduction_uom,
//       deduction_amount,
//       deduction_percentage,
//       deduction_percentage_to,
//       deduction_category,
//       bonus_amount,
//       daily_allowance_amount,
//     }) => {
//       await pmeUpdate({
//         idToEdit: itemData._id,
//         name,
//         level,
//         type,
//         allowance_uom,
//         allowance_amount,
//         from_date,
//         to_date,
//         users: employees,
//         allowance_percentage,
//         allowance_percentage_to,
//         allowance_perc_allowances_ids,
//         deduction_uom,
//         deduction_amount,
//         deduction_percentage,
//         deduction_percentage_to,
//         deduction_perc_allowances_ids,
//         deduction_category,
//         bonus_amount,
//         daily_allowance_amount,
//       });
//     },
//   });

//   useEffect(() => {
//     if (isSuccess) {
//       const message = `${data?.message}` || "Completed";
//       Swal.fire({
//         title: message,
//         icon: "success",
//         timer: 5000,
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       }).then((result) => {
//         if (result.isConfirmed || result.isDismissed) {
//           refetch();
//           setOpen(false);
//         }
//       });
//     }
//     if (error) {
//       if ("data" in error) {
//         const errorData = error as any;
//         Swal.fire({
//           title: "Oops...",
//           text: errorData?.data?.error || "Something went wrong!",
//           icon: "error",
//           // timer: 5000,
//           confirmButtonColor: "#727cf5",
//           showConfirmButton: true,
//         });
//       }
//     }
//   }, [isSuccess, error]);

//   const { errors, touched, values, handleChange, handleSubmit } = formik;

//   return (
//     <div className="fade-in">
//       <div className="flex items-center justify-center fade-in">
//         <img src="/images/jodi-logo.png" alt="" />
//       </div>
//       <form className="space-y-4" onSubmit={handleSubmit}>
//         <div>
//           <label htmlFor="name" className={`${styles.label}`}>
//             PME's Name
//           </label>
//           <input
//             type="text"
//             id="name"
//             value={values.name}
//             onChange={handleChange}
//             placeholder="Enter Payroll Monetary Element's Name"
//             className={`${styles.input} disabled:bg-gray-200`}
//             disabled
//           />
//           {errors.name && touched.name && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.name}
//             </span>
//           )}
//         </div>
//         <div>
//           <label htmlFor="level" className={`${styles.label}`}>
//             Level
//           </label>
//           <select
//             name="level"
//             id="level"
//             value={values.level}
//             onChange={handleChange}
//             className={`${styles.input} disabled:bg-gray-200`}
//             disabled
//           >
//             <option value="">------</option>
//             <option value="General">General</option>
//             <option value="Personal">Personal</option>
//           </select>
//           {errors.level && touched.level && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.level}
//             </span>
//           )}
//         </div>
//         {values.level === "Personal" && (
//           <>
//             <div>
//               <label htmlFor="level" className={`${styles.label}`}>
//                 Select Employees
//               </label>
//               <Select
//                 mode="multiple"
//                 showSearch
//                 id="employees"
//                 style={{ width: "100%" }}
//                 placeholder="Choose..."
//                 value={employees}
//                 optionFilterProp="label"
//                 filterOption={(input, option) =>
//                   (option?.label as string)
//                     .toLowerCase()
//                     .includes(input.toLowerCase())
//                 }
//                 onChange={(selectedOptions: any) => {
//                   if (selectedOptions.includes("")) {
//                     // If "Select All" is selected, set employees to all options including "Select All"
//                     setEmployees(
//                       employeeList
//                         .map((employee: any) => employee.id)
//                         .concat("")
//                     );
//                   } else {
//                     // Update the state with the selected options
//                     setEmployees(selectedOptions);
//                   }
//                 }}
//               >
//                 {/* "Select All" option */}
//                 <Option value="" label="Select All">
//                   Select All
//                 </Option>

//                 {/* Employee options */}
//                 {employeeList &&
//                   employeeList.map((employee: any, i: number) => (
//                     <Option
//                       key={i}
//                       value={employee.id}
//                       label={`${employee.staff_id} - ${employee.firstname} ${employee.lastname}`} // Set label for search
//                     >
//                       {employee.staff_id} - {employee.firstname}{" "}
//                       {employee.lastname}
//                     </Option>
//                   ))}
//               </Select>
//             </div>
//             <div className="flex justify-between">
//               <div className="w-[45%]">
//                 <label htmlFor="fromDate" className={`${styles.label}`}>
//                   From
//                 </label>
//                 <input
//                   type="date"
//                   name="from_date"
//                   id="from_date"
//                   value={values.from_date}
//                   onChange={handleChange}
//                   className={styles.input}
//                 />
//                 {errors.from_date && touched.from_date && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.from_date}
//                   </span>
//                 )}
//               </div>
//               <div className="w-[45%]">
//                 <label htmlFor="toDate" className={`${styles.label} `}>
//                   To
//                 </label>
//                 <input
//                   type="date"
//                   name="to_date"
//                   id="to_date"
//                   value={values.to_date}
//                   onChange={handleChange}
//                   className={`${styles.input}`}
//                 />
//                 {errors.to_date && touched.to_date && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.to_date}
//                   </span>
//                 )}
//               </div>
//             </div>
//           </>
//         )}
//         <div>
//           <label htmlFor="type" className={`${styles.label}`}>
//             Type
//           </label>
//           <select
//             name="type"
//             id="type"
//             value={values.type}
//             onChange={handleChange}
//             className={`${styles.input} disabled:bg-gray-200`}
//             disabled
//           >
//             <option value="">------</option>
//             <option value="allowance">Allowance</option>
//             <option value="daily_allowance">
//               Daily Allowance(Only applicable to clock-In staff)
//             </option>
//             <option value="deduction">Deduction</option>
//             <option value="bonus">Bonus</option>
//           </select>
//           {errors.type && touched.type && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.type}
//             </span>
//           )}
//         </div>
//         {values.type === "allowance" && (
//           <>
//             <div>
//               <label htmlFor="allowance_uom" className={`${styles.label}`}>
//                 Allowance Type
//               </label>
//               <select
//                 name="allowance_uom"
//                 id="allowance_uom"
//                 value={values.allowance_uom}
//                 onChange={handleChange}
//                 className={`${styles.input} disabled:bg-gray-200`}
//                 disabled
//               >
//                 <option value="">------</option>
//                 <option value="amount">Amount</option>
//                 <option value="percentage">Percentage</option>
//               </select>
//             </div>

//             {values.allowance_uom === "amount" && (
//               <>
//                 <div>
//                   <label
//                     htmlFor="allowance_amount"
//                     className={`${styles.label}`}
//                   >
//                     Allowance Amount
//                   </label>
//                   <input
//                     type="number"
//                     id="allowance_amount"
//                     value={values.allowance_amount}
//                     onChange={handleChange}
//                     className={`${styles.input} disabled:bg-gray-200`}
//                     placeholder="Enter Allowance Amount"
//                     disabled
//                   />
//                 </div>
//               </>
//             )}
//             {values.allowance_uom === "percentage" && (
//               <>
//                 <div>
//                   <label
//                     htmlFor="allowance_percentage"
//                     className={`${styles.label}`}
//                   >
//                     Allowance Percentage
//                   </label>
//                   <input
//                     type="number"
//                     id="allowance_percentage"
//                     value={values.allowance_percentage}
//                     max={100}
//                     onChange={handleChange}
//                     className={`${styles.input} disabled:bg-gray-200`}
//                     placeholder="Enter Allowance Percentage"
//                     disabled
//                   />
//                 </div>
//                 <div>
//                   <label
//                     htmlFor="allowance_percentage_to"
//                     className={`${styles.label}`}
//                   >
//                     Apply to
//                   </label>
//                   <select
//                     name="allowance_percentage_to"
//                     id="allowance_percentage_to"
//                     value={values.allowance_percentage_to}
//                     onChange={handleChange}
//                     className={`${styles.input} disabled:bg-gray-200`}
//                     disabled
//                   >
//                     <option value="">------</option>
//                     <option value="salary">Basic Salary</option>
//                     <option value="allowances">Allowances</option>
//                   </select>
//                 </div>
//               </>
//             )}

//             {values.allowance_percentage_to === "allowances" && (
//               <>
//                 <div>
//                   <label htmlFor="allowance_perc_allowances_ids">
//                     Select Allowances
//                   </label>
//                   <Select
//                     mode="multiple"
//                     id="allowance_perc_allowances_ids"
//                     style={{ width: "100%" }}
//                     placeholder="Choose..."
//                     value={allowance_perc_allowances_ids}
//                     onChange={(selectedOptions) =>
//                       setAllowance_perc_allowances_ids(selectedOptions)
//                     }
//                     disabled
//                   >
//                     {/* <Option value="">s</Option> */}
//                     {allowancesList &&
//                       allowancesList.data !== null &&
//                       allowancesList.data
//                         .filter(
//                           (allowance: any) => allowance.type === "allowance"
//                         )
//                         .map((allowance: any) => (
//                           <Option key={allowance._id} value={allowance._id}>
//                             {allowance.name}
//                           </Option>
//                         ))}
//                   </Select>
//                 </div>
//               </>
//             )}
//           </>
//         )}

//         {values.type === "deduction" && (
//           <>
//             <div>
//               <label htmlFor="deduction_uom" className={`${styles.label}`}>
//                 Select Deduction Type
//               </label>
//               <select
//                 name="deduction_uom"
//                 id="deduction_uom"
//                 value={values.deduction_uom}
//                 onChange={handleChange}
//                 className={`${styles.input} disabled:bg-gray-200`}
//                 disabled
//               >
//                 <option value="">------</option>
//                 <option value="amount">Amount</option>
//                 <option value="percentage">Percentage</option>
//               </select>
//             </div>

//             <div>
//               <label htmlFor="deduction_category" className={`${styles.label}`}>
//                 Select Deduction Category
//               </label>
//               <select
//                 name="deduction_category"
//                 id="deduction_category"
//                 value={values.deduction_category}
//                 onChange={handleChange}
//                 className={`${styles.input} disabled:bg-gray-200`}
//                 disabled
//               >
//                 <option value="">------</option>
//                 <option value="other">Other</option>
//                 <option value="tier_3">Tier 3</option>
//                 <option value="welfare">Welfare</option>
//               </select>
//             </div>

//             {values.deduction_uom === "amount" && (
//               <>
//                 <div>
//                   <label
//                     htmlFor="deduction_amount"
//                     className={`${styles.label}`}
//                   >
//                     Deduction Amount
//                   </label>
//                   <input
//                     type="number"
//                     id="deduction_amount"
//                     value={values.deduction_amount}
//                     onChange={handleChange}
//                     className={`${styles.input} disabled:bg-gray-200`}
//                     placeholder="Enter Deduction Amount"
//                     disabled
//                   />
//                 </div>
//               </>
//             )}

//             {values.deduction_uom === "percentage" && (
//               <>
//                 <div>
//                   <label
//                     htmlFor="deduction_percentage"
//                     className={`${styles.label}`}
//                   >
//                     Deduction Percentage
//                   </label>
//                   <input
//                     type="number"
//                     id="deduction_percentage"
//                     value={values.deduction_percentage}
//                     max={100}
//                     onChange={handleChange}
//                     className={`${styles.input} disabled:bg-gray-200`}
//                     placeholder="Enter Deduction Percentage"
//                     disabled
//                   />
//                 </div>
//                 <div>
//                   <label
//                     htmlFor="deduction_percentage_to"
//                     className={`${styles.label}`}
//                   >
//                     Apply to
//                   </label>
//                   <select
//                     name="deduction_percentage_to"
//                     id="deduction_percentage_to"
//                     value={values.deduction_percentage_to}
//                     onChange={handleChange}
//                     className={`${styles.input} disabled:bg-gray-200`}
//                     disabled
//                   >
//                     <option value="">------</option>
//                     <option value="salary">Basic Salary</option>
//                     <option value="gross">Gross Salary</option>
//                     <option value="allowances">Allowances</option>
//                   </select>
//                 </div>

//                 {values.deduction_percentage_to === "allowances" && (
//                   <>
//                     <div>
//                       <label htmlFor="allowance_perc_allowances_ids">
//                         Select Allowances
//                       </label>
//                       <Select
//                         mode="multiple"
//                         id="deduction_perc_allowances_ids"
//                         style={{ width: "100%" }}
//                         placeholder="Choose..."
//                         value={deduction_perc_allowances_ids}
//                         onChange={(selectedOptions) =>
//                           setDeduction_perc_allowances_ids(selectedOptions)
//                         }
//                         disabled
//                       >
//                         {/* <Option value="">s</Option> */}
//                         {allowancesList &&
//                           allowancesList.data !== null &&
//                           allowancesList.data
//                             .filter(
//                               (allowance: any) => allowance.type === "allowance"
//                             )
//                             .map((allowance: any) => (
//                               <Option key={allowance._id} value={allowance._id}>
//                                 {allowance.name}
//                               </Option>
//                             ))}
//                       </Select>
//                     </div>
//                   </>
//                 )}
//               </>
//             )}
//           </>
//         )}

//         {values.type === "bonus" && (
//           <>
//             <div>
//               <label htmlFor="bonus_amount" className={`${styles.label}`}>
//                 Bonus Amount
//               </label>
//               <input
//                 type="number"
//                 id="bonus_amount"
//                 value={values.bonus_amount}
//                 onChange={handleChange}
//                 className={`${styles.input} disabled:bg-gray-200`}
//                 placeholder="Enter Bonus Amount"
//                 disabled
//               />
//             </div>
//           </>
//         )}

//         {values.type === "daily_allowance" && (
//           <>
//             <div>
//               <label
//                 htmlFor="daily_allowance_amount"
//                 className={`${styles.label}`}
//               >
//                 Daily Allowance Amount
//               </label>
//               <input
//                 type="number"
//                 id="daily_allowance_amount"
//                 value={values.daily_allowance_amount}
//                 onChange={handleChange}
//                 className={`${styles.input} disabled:bg-gray-200`}
//                 placeholder="Enter Daily Allowance Amount"
//                 disabled={values.level == "General"}
//               />
//             </div>
//           </>
//         )}

//         <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
//           <button
//             type="submit"
//             className={`${styles.small_btn}`}
//             disabled={isLoading}
//           >
//             {isLoading ? "Please wait" : "Submit"}
//           </button>
//         </div>
//         <br />
//       </form>
//     </div>
//   );
// };
