import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useBankStoreMutation } from "../../redux/features/bank/bankApi";
import { useEffect } from "react";
import Swal from "sweetalert2";

const schema = Yup.object().shape({
  name: Yup.string().required("Budget cycle name is required"),
  // description: Yup.string().required("Describe the budget cycle"),
  start_date: Yup.date()
    .nullable()
    .typeError("Invalid date format")
    .required("Start date is required"),
  end_date: Yup.date()
    .nullable()
    .min(Yup.ref("start_date"), "To date cannot be earlier than the start date")
    .typeError("Invalid date format")
    .required("End date is required"),
});

const transformDateForInput = (mongoDate: any) => {
  if (!mongoDate) return "";
  const date = new Date(mongoDate);
  const formattedDate = date.toISOString().split("T")[0];
  return formattedDate;
};

const EditCycles = ({ setOpen, itemData, refetch }: any) => {
  const [bankStore, { data, isSuccess, isLoading, error }] =
    useBankStoreMutation();
  const formik = useFormik({
    initialValues: {
      name: (itemData?.name as string) || "",
      start_date: transformDateForInput(itemData?.start_date),
      end_date: transformDateForInput(itemData?.end_date),
      description: "",
    },
    validationSchema: schema,
    onSubmit: async ({ name }) => {
      await bankStore({ name });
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
            Cycle Name
          </label>
          <input
            type="text"
            id="name"
            value={values.name}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Cycle Name"
          />
          {errors.name && touched.name && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.name}
            </span>
          )}
        </div>

        <div className="flex justify-between max-md:block">
          <div className="w-[45%] max-md:w-full max-md:mb-4">
            <label htmlFor="start_date" className={`${styles.label}`}>
              From
            </label>
            <input
              type="date"
              name="start_date"
              id="start_date"
              value={values.start_date}
              onChange={handleChange}
              className={styles.input}
            />
            {errors.start_date && touched.start_date && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.start_date}
              </span>
            )}
          </div>
          <div className="w-[45%] max-md:w-full">
            <label htmlFor="end_date" className={`${styles.label} `}>
              To
            </label>
            <input
              type="date"
              name="end_date"
              id="end_date"
              value={values.end_date}
              onChange={handleChange}
              className={`${styles.input}`}
            />
            {errors.end_date && touched.end_date && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.end_date}
              </span>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="notes" className={`${styles.label}`}>
            Description
          </label>
          <textarea
            id="description"
            value={values.description}
            onChange={handleChange}
            className={`w-full text-[14px] bg-transparent border h-[100px] rounded text-[#6c757d] px-2 outline-none mt-[4px]`}
            placeholder="Write a short description about this cycle"
          />
          {errors.description && touched.description && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.description}
            </span>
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

export default EditCycles;
