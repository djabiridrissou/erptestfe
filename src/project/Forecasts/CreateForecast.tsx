import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect } from "react";
import Swal from "sweetalert2";
import { useCreateBudgetForecastMutation } from "../../redux/features/finance/budget";
import { useParams } from "react-router-dom";

const schema = Yup.object().shape({
  from: Yup.date()
    .required("From date is required")
    .typeError("Invalid date format"),
  to: Yup.date()
    .required("To date is required")
    .nullable()
    .min(Yup.ref("from"), "To date cannot be earlier than the start date")
    .typeError("Invalid date format"),
});

const CreateForecast = ({ setOpen, refetch }: any) => {
  const { id: project_id } = useParams();
  const [createForecast, { data, isSuccess, isLoading, error }] =
    useCreateBudgetForecastMutation();
  const formik = useFormik({
    initialValues: {
      from: "",
      to: "",
    },
    validationSchema: schema,
    onSubmit: async ({ from, to }) => {
      await createForecast({
        project_id,
        from,
        to,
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
        Create A Milestone
      </h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="expected_start" className={`${styles.label}`}>
            From
          </label>
          <input
            type="date"
            id="from"
            value={values.from}
            onChange={handleChange}
            className={`${styles.input} ${
              errors.from && touched.from && "border-red-500"
            }`}
            placeholder=""
          />
          {errors.from && touched.from && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.from}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="expected_closure" className={`${styles.label}`}>
            To
          </label>
          <input
            type="date"
            id="to"
            value={values.to}
            onChange={handleChange}
            className={`${styles.input} ${
              errors.to && touched.to && "border-red-500"
            }`}
            placeholder=""
          />
          {errors.to && touched.to && (
            <span className="text-red-500 pt-2 block fade-in">{errors.to}</span>
          )}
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
  );
};

export default CreateForecast;
