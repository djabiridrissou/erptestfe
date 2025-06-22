import { styles } from "../../../styles";
import { Select } from "antd";
const { Option } = Select;
import { useEffect, useState, useMemo } from "react"; 
import { useFormik } from "formik";
import * as Yup from "yup";
import { useRankUpdateMutation } from "../../../redux/features/sections/ranksApi";
import { usePmeFullListQuery } from "../../../redux/features/configurations/pmeApi";
import Swal from "sweetalert2";
import { useFetchExchageRatessQuery } from "../../../redux/features/finance/exchange_rate"; 

const schema = Yup.object().shape({
  name: Yup.string().required("Rank name is required"),
  basic_salary: Yup.number()
    .typeError("Basic salary must be a number")
    .required("Basic salary is required")
    .min(0, "Basic salary cannot be negative"),
  hourly_rate: Yup.number()
    .typeError("Hourly rate must be a number")
    .required("Hourly rate is required")
    .min(0, "Hourly rate cannot be negative"),
});

const EditRank = ({ setOpen, itemData, refetch }: any) => {
  const [allowances_ids, setAllowances] = useState(
    itemData?.allowances_ids || []
  );
  const [deductions_ids, setDeductions] = useState(
    itemData?.deductions_ids || []
  );

  const { data: allowancesList } = usePmeFullListQuery({});
  const [rankUpdate, { data, isSuccess, error, isLoading }] =
    useRankUpdateMutation();

  // Fetch exchange rates
  const { data: ratesData } = useFetchExchageRatessQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "",
    sortOrder: "",
  });

  // Extract the USD to GHS rate using useMemo for efficiency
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
      basic_salary: itemData?.basic_salary ?? "0", // GHS (Base)
      hourly_rate: itemData?.hourly_rate ?? "0", // GHS (Base)
      basic_salary_usd: "0", // USD equivalent
      hourly_rate_usd: "0", // USD equivalent
      allowable_leave_days: itemData?.allowable_leave_days ?? "0",
    },
    validationSchema: schema,
    onSubmit: async ({ name, basic_salary, hourly_rate, hourly_rate_usd, basic_salary_usd }) => {
      await rankUpdate({
        idToEdit: itemData._id,
        name,
        basic_salary: basic_salary?.toString(),
        allowances_ids,
        deductions_ids,
        hourly_rate,
        hourly_rate_usd,
        basic_salary_usd
      });
    },
  });

  const { errors, touched, values, handleSubmit, setFieldValue } = formik;

  // Effect to populate initial USD values once the exchange rate is loaded
  useEffect(() => {
    if (usdToGhsRate && itemData) {
      const initialSalaryGHS = parseFloat(itemData.basic_salary) || 0;
      const initialHourlyGHS = parseFloat(itemData.hourly_rate) || 0;

      setFieldValue(
        "basic_salary_usd",
        (initialSalaryGHS / usdToGhsRate).toFixed(2)
      );
      setFieldValue(
        "hourly_rate_usd",
        (initialHourlyGHS / usdToGhsRate).toFixed(2)
      );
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
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error, data, refetch, setOpen]);

  // Custom handler for currency inputs to perform conversions
  const handleCurrencyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    const numericValue = parseFloat(value) || 0;

    setFieldValue(id, value);

    if (usdToGhsRate) {
      switch (id) {
        case "basic_salary":
          setFieldValue(
            "basic_salary_usd",
            (numericValue / usdToGhsRate).toFixed(2)
          );
          break;
        case "basic_salary_usd":
          setFieldValue(
            "basic_salary",
            (numericValue * usdToGhsRate).toFixed(2)
          );
          break;
        case "hourly_rate":
          setFieldValue(
            "hourly_rate_usd",
            (numericValue / usdToGhsRate).toFixed(2)
          );
          break;
        case "hourly_rate_usd":
          setFieldValue(
            "hourly_rate",
            (numericValue * usdToGhsRate).toFixed(2)
          );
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
        <div>
          <label htmlFor="name" className={`${styles.label}`}>
            Rank Name
          </label>
          <input
            type="text"
            id="name"
            value={values.name}
            onChange={formik.handleChange}
            className={`${styles.input}`}
            placeholder="Enter Rank Name"
          />
          {errors.name && touched.name && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.name as string}
            </span>
          )}
        </div>

        {usdToGhsRate && (
          <div className="text-sm text-gray-500 text-center">
            Using rate: 1 USD = {usdToGhsRate} GHS
          </div>
        )}

        <div className="flex gap-4">
          <div className="w-1/2">
            <label htmlFor="basic_salary" className={`${styles.label}`}>
              Basic Salary (GHS - Base)
            </label>
            <input
              type="number"
              id="basic_salary"
              value={values.basic_salary}
              onChange={handleCurrencyChange}
              className={`${styles.input}`}
              placeholder="Enter Basic Salary in GHS"
            />
            {errors.basic_salary && touched.basic_salary && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.basic_salary as string}
              </span>
            )}
          </div>

          <div className="w-1/2">
            <label htmlFor="basic_salary_usd" className={`${styles.label}`}>
              Basic Salary (USD)
            </label>
            <input
              type="number"
              id="basic_salary_usd"
              value={values.basic_salary_usd}
              onChange={handleCurrencyChange}
              className={`${styles.input} ${
                !usdToGhsRate ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              placeholder="Enter Basic Salary in USD"
              disabled={!usdToGhsRate}
            />
          </div>
        </div>

        <div className="flex gap-4">
          <div className="w-1/2">
            <label htmlFor="hourly_rate" className={`${styles.label}`}>
              Hourly Rate (GHS - Base)
            </label>
            <input
              type="number"
              id="hourly_rate"
              value={values.hourly_rate}
              onChange={handleCurrencyChange}
              className={`${styles.input}`}
              placeholder="Enter Hourly Rate in GHS"
            />

            {errors.hourly_rate && touched.hourly_rate && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.hourly_rate as string}
              </span>
            )}
          </div>

          <div className="w-1/2">
            <label htmlFor="hourly_rate_usd" className={`${styles.label}`}>
              Hourly Rate (USD)
            </label>
            <input
              type="number"
              id="hourly_rate_usd"
              value={values.hourly_rate_usd}
              onChange={handleCurrencyChange}
              className={`${styles.input} ${
                !usdToGhsRate ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              placeholder="Enter Hourly Rate in USD"
              disabled={!usdToGhsRate}
            />
          </div>
        </div>

        <div>
          <label htmlFor="allowances">Select Allowances</label>
          <Select
            mode="multiple"
            id="allowances"
            style={{ width: "100%" }}
            placeholder="Choose..."
            value={allowances_ids}
            onChange={(selectedOptions) => setAllowances(selectedOptions)}
          >
            {allowancesList?.data
              ?.filter(
                (item: any) =>
                  (item.type === "allowance" ||
                    item.type === "bonus" ||
                    item.type === "daily_allowance") &&
                  item.level === "General"
              )
              .map((allowance: any) => (
                <Option key={allowance._id} value={allowance._id}>
                  {allowance.name}
                </Option>
              ))}
          </Select>
        </div>

        <div>
          <label htmlFor="deductions">Select Deductions</label>
          <Select
            mode="multiple"
            id="deductions"
            style={{ width: "100%" }}
            placeholder="Choose..."
            value={deductions_ids}
            onChange={(selectedOptions) => setDeductions(selectedOptions)}
          >
            {allowancesList?.data
              ?.filter(
                (item: any) =>
                  item.type === "deduction" && item.level === "General"
              )
              .map((deduction: any) => (
                <Option key={deduction._id} value={deduction._id}>
                  {deduction.name}
                </Option>
              ))}
          </Select>
        </div>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button type="submit" className={`${styles.small_btn}`}>
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
        <br />
      </form>
    </div>
  );
};

export default EditRank;
// import { styles } from "../../../styles";
// import { Select } from "antd";
// const { Option } = Select;
// import { useEffect, useState } from "react";
// import { useFormik } from "formik";
// import * as Yup from "yup";
// import { useRankUpdateMutation } from "../../../redux/features/sections/ranksApi";
// import { usePmeFullListQuery } from "../../../redux/features/configurations/pmeApi";
// import Swal from "sweetalert2";

// const schema = Yup.object().shape({
//   name: Yup.string().required("Rank name is required"),
//   basic_salary: Yup.string().required("Basic salary is required"),
// });

// const EditRank = ({ setOpen, itemData, refetch }: any) => {
//   const [allowances_ids, setAllowances] = useState(
//     itemData?.allowances_ids || []
//   );
//   const [deductions_ids, setDeductions] = useState(
//     itemData?.deductions_ids || []
//   );

//   const { data: allowancesList } = usePmeFullListQuery({});

//   const [rankUpdate, { data, isSuccess, error, isLoading }] =
//     useRankUpdateMutation();

//   console.log(itemData);

//   const formik = useFormik({
//     initialValues: {
//       name: itemData?.name as string,
//       basic_salary: itemData?.basic_salary as string | number,
//       hourly_rate: itemData?.hourly_rate as string | number,
//       allowable_leave_days: itemData?.allowable_leave_days as string | number,
//     },
//     validationSchema: schema,
//     onSubmit: async ({
//       name,
//       basic_salary,
//       hourly_rate,
//       // allowable_leave_days,
//     }) => {
//       await rankUpdate({
//         idToEdit: itemData._id,
//         name,
//         basic_salary: basic_salary?.toString(),
//         allowances_ids,
//         deductions_ids,
//         hourly_rate,
//         // allowable_leave_days,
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
//             Rank Name
//           </label>
//           <input
//             type="text"
//             id="name"
//             value={values.name}
//             onChange={handleChange}
//             className={`${styles.input}`}
//             placeholder="Enter Department Name"
//           />
//           {errors.name && touched.name && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.name}
//             </span>
//           )}
//         </div>
//         <div>
//           <label htmlFor="salary" className={`${styles.label}`}>
//             Basic Salary
//           </label>
//           <input
//             type="number"
//             id="basic_salary"
//             value={values.basic_salary}
//             onChange={handleChange}
//             className={`${styles.input}`}
//             placeholder="Enter Basic Salary"
//           />
//           {errors.basic_salary && touched.basic_salary && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.basic_salary}
//             </span>
//           )}
//         </div>

//         <div>
//           <label htmlFor="hourly_rate" className={`${styles.label}`}>
//             Hourly Rate
//           </label>
//           <input
//             type="number"
//             id="hourly_rate"
//             value={values.hourly_rate}
//             onChange={handleChange}
//             className={`${styles.input}`}
//             placeholder="Ex: 200"
//           />
//         </div>

//         <div>
//           <label htmlFor="allowances">Select Allowances</label>
//           <Select
//             mode="multiple"
//             id="allowances"
//             style={{ width: "100%" }}
//             placeholder="Choose..."
//             value={allowances_ids}
//             onChange={(selectedOptions) => setAllowances(selectedOptions)}
//           >
//             {allowancesList &&
//               allowancesList.data?.length > 0 &&
//               allowancesList.data
//                 .filter(
//                   (allowance: any) =>
//                     (allowance.type === "allowance" &&
//                       allowance.level === "General") ||
//                     (allowance.type === "bonus" &&
//                       allowance.level === "General") ||
//                     (allowance.type === "daily_allowance" &&
//                       allowance.level === "General")
//                 )
//                 .map((allowance: any) => (
//                   <Option key={allowance._id} value={allowance._id}>
//                     {allowance.name}
//                   </Option>
//                 ))}{" "}
//           </Select>
//         </div>

//         <div>
//           <label htmlFor="deductions">Select Deductions</label>
//           <Select
//             mode="multiple"
//             id="deductions"
//             style={{ width: "100%" }}
//             placeholder="Choose..."
//             value={deductions_ids}
//             onChange={(selectedOptions) => setDeductions(selectedOptions)}
//           >
//             {allowancesList &&
//               allowancesList.data?.length > 0 &&
//               allowancesList.data
//                 .filter(
//                   (allowance: any) =>
//                     allowance.type === "deduction" &&
//                     allowance.level === "General"
//                 )
//                 .map((allowance: any) => (
//                   <Option key={allowance._id} value={allowance._id}>
//                     {allowance.name}
//                   </Option>
//                 ))}{" "}
//           </Select>
//         </div>

//         {/* <div>
//           <label htmlFor="allowable_leave_day" className={`${styles.label}`}>
//             Allowable leave days
//           </label>
//           <input
//             type="number"
//             id="allowable_leave_days"
//             value={values.allowable_leave_days}
//             onChange={handleChange}
//             className={`${styles.input}`}
//             placeholder="Ex: 15"
//           />
//         </div> */}

//         <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
//           <button type="submit" className={`${styles.small_btn}`}>
//             {isLoading ? "Please wait" : "Submit"}
//           </button>
//         </div>
//         <br />
//       </form>
//     </div>
//   );
// };

// export default EditRank;
