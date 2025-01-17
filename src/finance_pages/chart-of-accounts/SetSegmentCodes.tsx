import { useFormik } from "formik";
import * as Yup from "yup";
import { useSetSegmentCodeMutation } from "../../redux/features/accounts/chart_of_accounts";
import Swal from "sweetalert2";
import { styles } from "../../styles";
import { useEffect } from "react";

const schema = Yup.object().shape({
  code: Yup.string().required("Code is required"),
  description: Yup.string().required("Description is Required"),
});

const SetSegmentCodes = ({ data, refetch, setOpen }: any) => {
  const [createSegmentCode, { data: storedData, isSuccess, isLoading, error }] =
    useSetSegmentCodeMutation();

  const formik = useFormik({
    initialValues: { code: "", description: "" },
    validationSchema: schema,
    onSubmit: async ({ code, description }) => {
      await createSegmentCode({
        segment_item_name: data?.segmentName,
        code,
        description,
      });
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

  console.log(data);
  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <br />
      <h1 className="text-center font-medium text-lg">
        Set Chart of Account Segment Code
      </h1>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {data?.type == "number" && (
          <div>
            <label htmlFor="code" className={`${styles.label}`}>
              Code
            </label>
            <input
              type="text"
              id="code"
              value={values.code}
              onChange={handleChange}
              className={`${styles.input}`}
              placeholder={`Enter Code (Value Range: ${data?.min} - ${data?.max})`}
            />
            {errors.code && touched.code && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.code}
              </span>
            )}
          </div>
        )}

        {data?.type == "string" && (
          <div>
            <label htmlFor="code" className={`${styles.label}`}>
              Code
            </label>
            <input
              type="text"
              id="code"
              value={values.code}
              onChange={handleChange}
              className={`${styles.input}`}
              placeholder={`Enter Code (Max length: ${data?.length}) `}
              maxLength={data?.length}
            />
            {errors.code && touched.code && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.code}
              </span>
            )}
          </div>
        )}

        <div>
          <label htmlFor="description" className={`${styles.label}`}>
            Description
          </label>
          <input
            type="text"
            id="description"
            value={values.description}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder={`Enter Description`}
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

export default SetSegmentCodes;
