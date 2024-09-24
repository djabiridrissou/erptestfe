import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect } from "react";
import Swal from "sweetalert2";
import {
  useUpdateOvertimeRequestMutation,
  useFetchOvertimeFullListQuery,
} from "../../redux/features/employee-portal-api/overtime";
import { Select } from "antd";
const { Option } = Select;

const schema = Yup.object().shape({
  overtime_config_id: Yup.string().required("Overtime type is required"),
  overtime_date: Yup.string().required("Overtime date is required"),
});

const EditOvertime = ({ setOpen, itemData, refetch }: any) => {
  const [updateOvertime, { data, isSuccess, isLoading, error }] =
    useUpdateOvertimeRequestMutation();

  const { data: overtimeList } = useFetchOvertimeFullListQuery({});

  const formik = useFormik({
    initialValues: {
      overtime_config_id: (itemData?.overtime_config_id as string) || "",
      overtime_date:
        (itemData?.overtime_date?.substring(0, 10) as string) || "",
    },
    validationSchema: schema,
    onSubmit: async ({ overtime_config_id, overtime_date }) => {
      await updateOvertime({
        overtime_id: itemData?._id,
        overtime_config_id,
        overtime_date,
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
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, setFieldValue, handleChange, handleSubmit } =
    formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="overtime_config_id" className={`${styles.label}`}>
            Overtime type
          </label>
          <Select
            id="overtime_config_id"
            style={{ width: "100%" }}
            value={values.overtime_config_id} // Assuming this is the selected value
            onChange={(value) => setFieldValue("overtime_config_id", value)} // Update formik's value
            placeholder="Select Overtime Type"
          >
            <Option value="">- - - - - -</Option>
            {overtimeList &&
              overtimeList?.data?.length > 0 &&
              overtimeList?.data?.map((overtime: any) => (
                <Option key={overtime._id} value={overtime._id}>
                  {overtime.name}
                </Option>
              ))}
          </Select>

          {errors.overtime_config_id && touched.overtime_config_id && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.overtime_config_id}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="overtime_date" className={`${styles.label}`}>
            Date
          </label>
          <input
            type="date"
            id="overtime_date"
            value={values.overtime_date}
            onChange={handleChange}
            className={`${styles.input}`}
          />
          {errors.overtime_date && touched.overtime_date && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.overtime_date}
            </span>
          )}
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

export default EditOvertime;
