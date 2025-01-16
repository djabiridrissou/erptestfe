import { styles } from "../../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect } from "react";
import Swal from "sweetalert2";
import { Input, InputNumber } from "antd";
import { useUpdateBudgetEstimateMutation } from "../../../redux/features/finance/projects";

const schema = Yup.object().shape({
  budget_ceiling: Yup.string().required("Budget ceiling is required."),
  returning_days: Yup.string().required("Submit by is required."),
});

const EditBudgetEstimate = ({ setOpen, refetch, itemData }: any) => {
  const [budgetEstimateUpdate, { data, isSuccess, isLoading, error }] =
    useUpdateBudgetEstimateMutation();
  const formik = useFormik({
    initialValues: {
      budget_ceiling: (itemData?.budget_ceiling as string) || "",
      notes: (itemData?.notes as string) || "",
      returning_days: (itemData?.submit_by?.substring(0, 10) as string) || "",
    },
    validationSchema: schema,
    onSubmit: async ({ budget_ceiling, notes, returning_days }) => {
      await budgetEstimateUpdate({
        id: itemData?._id,
        budget_ceiling,
        notes,
        submit_by: returning_days,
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
      <h1 className="text-center text-lg text-[#000] font-medium my-3">
        Edit Cost Estimate
      </h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="returning_days" className={`${styles.label}`}>
            Start Date
          </label>
          <input
            type="date"
            id="returning_days"
            value={values.returning_days}
            onChange={handleChange}
            className={`${styles.input} ${
              errors.returning_days &&
              touched.returning_days &&
              "border-red-500"
            }`}
            placeholder=""
          />
          {errors.returning_days && touched.returning_days && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.returning_days}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="returning_days" className={`${styles.label}`}>
            End Date
          </label>
          <input
            type="date"
            id="returning_days"
            value={values.returning_days}
            onChange={handleChange}
            className={`${styles.input} ${
              errors.returning_days &&
              touched.returning_days &&
              "border-red-500"
            }`}
            placeholder=""
          />
          {errors.returning_days && touched.returning_days && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.returning_days}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="returning_days" className={`${styles.label}`}>
            Submit By
          </label>
          <input
            type="date"
            id="returning_days"
            value={values.returning_days}
            onChange={handleChange}
            className={`${styles.input} ${
              errors.returning_days &&
              touched.returning_days &&
              "border-red-500"
            }`}
            placeholder=""
          />
          {errors.returning_days && touched.returning_days && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.returning_days}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="notes" className={`${styles.label}`}>
            Notes
          </label>
          <textarea
            id="notes"
            value={values.notes}
            onChange={handleChange}
            className={`w-full text-[14px]  border h-[100px] rounded text-[#6c757d] px-2 outline-none mt-[4px]`}
            placeholder="Add extra notes"
          />
          {errors.notes && touched.notes && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.notes}
            </span>
          )}
        </div>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn} `}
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

export default EditBudgetEstimate;
