import { styles } from "../../../styles";
import { Select } from "antd";
const { Option } = Select;
import { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useRankStoreMutation } from "../../../redux/features/sections/ranksApi";
import { usePmeFullListQuery } from "../../../redux/features/configurations/pmeApi";
import Swal from "sweetalert2";

const schema = Yup.object().shape({
  name: Yup.string().required("Rank name is required"),
  basic_salary: Yup.string().required("Basic salary is required"),
});

const AddRank = ({ setOpen, refetch }: any) => {
  const [allowances_ids, setAllowances] = useState([]);
  const [deductions_ids, setDeductions] = useState([]);

  const [rankStore, { data, isSuccess, isLoading, error }] =
    useRankStoreMutation();

  const { data: allowancesList } = usePmeFullListQuery({});

  const formik = useFormik({
    initialValues: {
      name: "",
      basic_salary: "0",
      hourly_rate: "0",
      allowable_leave_days: "0",
    },
    validationSchema: schema,
    onSubmit: async ({
      name,
      basic_salary,
      hourly_rate,
      allowable_leave_days,
    }) => {
      await rankStore({
        name,
        basic_salary: basic_salary?.toString(),
        allowances_ids,
        deductions_ids,
        hourly_rate,
        // allowable_leave_days,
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

  const { errors, touched, values, handleChange, handleSubmit } = formik;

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
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Rank Name"
          />
          {errors.name && touched.name && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.name}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="basic_salary" className={`${styles.label}`}>
            Basic Salary
          </label>
          <input
            type="number"
            id="basic_salary"
            value={values.basic_salary}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Basic Salary"
          />
          {errors.basic_salary && touched.basic_salary && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.basic_salary}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="hourly_rate" className={`${styles.label}`}>
            Hourly Rate
          </label>
          <input
            type="number"
            id="hourly_rate"
            value={values.hourly_rate}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Ex: 200"
          />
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
            {allowancesList &&
              allowancesList.data?.length > 0 &&
              allowancesList.data
                .filter(
                  (allowance: any) =>
                    (allowance.type === "allowance" &&
                      allowance.level === "General") ||
                    (allowance.type === "bonus" &&
                      allowance.level === "General") ||
                    (allowance.type === "daily_allowance" &&
                      allowance.level === "General")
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
            {allowancesList &&
              allowancesList.data?.length > 0 &&
              allowancesList.data
                .filter(
                  (allowance: any) =>
                    allowance.type === "deduction" &&
                    allowance.level === "General"
                )
                .map((allowance: any) => (
                  <Option key={allowance._id} value={allowance._id}>
                    {allowance.name}
                  </Option>
                ))}
          </Select>
        </div>
        {/* 
        <div>
          <label htmlFor="allowable_leave_days" className={`${styles.label}`}>
            Allowable leave days
          </label>
          <input
            type="number"
            id="allowable_leave_days"
            value={values.allowable_leave_days}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Ex: 15"
          />
        </div> */}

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

export default AddRank;
