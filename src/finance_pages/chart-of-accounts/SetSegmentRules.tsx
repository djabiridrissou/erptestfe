import { useFormik } from "formik";
import * as Yup from "yup";
import { useSetSegmentRuleMutation } from "../../redux/features/accounts/chart_of_accounts";
import { styles } from "../../styles";
import Swal from "sweetalert2";
import { useEffect } from "react";

const schema = Yup.object().shape({
  type: Yup.string().required("Value Set Type is Required"),
});

const SetSegmentRules = ({ data, refetch, setOpen }: any) => {
  const [createSegmentRule, { data: storedData, isSuccess, isLoading, error }] =
    useSetSegmentRuleMutation();

  const formik = useFormik({
    initialValues: { type: "", min: "", max: "", maxSize: "" },
    validationSchema: schema,
    onSubmit: async ({ type, min, max, maxSize }) => {
      const result = await Swal.fire({
        title: "Submit Segment Rule",
        text: "Once this segment rule is set, it cannot be easily changed. Are you sure you want to proceed?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, submit it!",
        cancelButtonText: "Cancel",
      });

      // If confirmed, proceed with the submission
      if (result.isConfirmed) {
        // Submit the data
        await createSegmentRule({ segmentName: data, type, min, max, maxSize });
      }
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${storedData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then(() => {
        setOpen();
        refetch();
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
  }, [isSuccess, error, storedData]);

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <br />

      <h1 className="text-center font-medium text-lg">
        Set Chart of Account Segment Rule
      </h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="type" className={`${styles.label}`}>
            Value Type
          </label>
          <select
            name="type"
            id="type"
            value={values.type}
            onChange={handleChange}
            className={`${styles.input}`}
          >
            <option value="">- - - - - -</option>
            <option value="number">Number</option>
            <option value="string">Text</option>
          </select>
        </div>

        {values.type == "number" && (
          <>
            <div>
              <label htmlFor="min" className={`${styles.label}`}>
                Min Value
              </label>
              <input
                type="number"
                id="min"
                value={values.min}
                onChange={handleChange}
                className={`${styles.input}`}
                placeholder="Enter Min Value"
              />
              {errors.type && touched.type && (
                <span className="text-red-500 pt-2 block fade-in">
                  {errors.type}
                </span>
              )}
            </div>
            <div>
              <label htmlFor="max" className={`${styles.label}`}>
                Max Value
              </label>
              <input
                type="number"
                id="max"
                value={values.max}
                onChange={handleChange}
                className={`${styles.input}`}
                placeholder="Enter Max Value"
              />
              {errors.type && touched.type && (
                <span className="text-red-500 pt-2 block fade-in">
                  {errors.type}
                </span>
              )}
            </div>
          </>
        )}

        {values.type == "string" && (
          <div>
            <label htmlFor="maxSize" className={`${styles.label}`}>
              Max Size
            </label>
            <input
              type="text"
              id="maxSize"
              value={values.maxSize}
              onChange={handleChange}
              className={`${styles.input}`}
              placeholder="Enter Max Value"
            />
            {errors.type && touched.type && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.type}
              </span>
            )}
          </div>
        )}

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

export default SetSegmentRules;
