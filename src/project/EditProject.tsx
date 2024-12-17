import { styles } from "../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect } from "react";
import Swal from "sweetalert2";
import { Input } from "antd";
import { useEditProjectMutation } from "../redux/features/finance/projects";

const schema = Yup.object().shape({
  description: Yup.string().required("Project description is required."),
  customer_name: Yup.string().required("Customer name is required."),
  expected_start: Yup.date().required().typeError("Invalid date format"),
  expected_closure: Yup.date()
    .required()
    .min(
      Yup.ref("expected_start"),
      "Expected closure date cannot be earlier than the start date"
    )
    .typeError("Invalid date format"),
});

const EditProject = ({ setOpen, refetch, itemData }: any) => {
  const [projectEdit, { data, isSuccess, isLoading, error }] =
    useEditProjectMutation();
  const formik = useFormik({
    initialValues: {
      description: (itemData?.description as string) || "",
      customer_name: (itemData?.customer_name as string) || "",
      expected_start:
        (itemData?.expected_start?.substring(0, 10) as string) || "",
      expected_closure:
        (itemData?.expected_closure?.substring(0, 10) as string) || "",
    },
    validationSchema: schema,
    onSubmit: async ({
      description,
      customer_name,
      expected_start,
      expected_closure,
    }) => {
      await projectEdit({
        project_id: itemData?._id,
        description,
        customer_name,
        expected_start,
        expected_closure,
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
        Create New Project
      </h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="description" className={`${styles.label}`}>
            Description
          </label>
          <Input
            type="text"
            id="description"
            value={values.description}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Project Description"
          />
          {errors.description && touched.description && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.description}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="customer_name" className={`${styles.label}`}>
            Customer Name
          </label>
          <Input
            type="text"
            id="customer_name"
            value={values.customer_name}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Customer Name"
          />
          {errors.customer_name && touched.customer_name && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.customer_name}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="expected_start" className={`${styles.label}`}>
            Expected Start
          </label>
          <input
            type="date"
            id="expected_start"
            value={values.expected_start}
            onChange={handleChange}
            className={`${styles.input} ${
              errors.expected_start &&
              touched.expected_start &&
              "border-red-500"
            }`}
            placeholder=""
          />
          {errors.expected_start && touched.expected_start && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.expected_start}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="expected_closure" className={`${styles.label}`}>
            Expected Closure
          </label>
          <input
            type="date"
            id="expected_closure"
            value={values.expected_closure}
            onChange={handleChange}
            className={`${styles.input} ${
              errors.expected_closure &&
              touched.expected_closure &&
              "border-red-500"
            }`}
            placeholder=""
          />
          {errors.expected_closure && touched.expected_closure && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.expected_closure}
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

export default EditProject;
