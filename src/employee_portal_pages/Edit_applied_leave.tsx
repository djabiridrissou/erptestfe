import { styles } from "../styles";
import { toast } from "react-hot-toast";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect } from "react";
import { useUpdateRequestMutation } from "../redux/features/employee-portal-api/leaveApi";

const schema = Yup.object().shape({
  leave_name: Yup.string().required("Leave name is required"),
  // start_date: Yup.string().required("Start date is required"),
  // end_date: Yup.string().required("End date is required"),

  start_date: Yup.date()
    .nullable()
    .typeError("Invalid date format")
    .required("Start date is required"),
  end_date: Yup.date()
    .nullable()
    .min(
      Yup.ref("start_date"),
      "To date cannot be earlier than the start date"
    )
    .typeError("Invalid date format")
    .required("End date is required"),
});

const transformDateForInput = (mongoDate: any) => {
  if (!mongoDate) return ""; // Return empty string if no date provided
  const date = new Date(mongoDate); // Create Date object from MongoDB date
  const formattedDate = date.toISOString().split("T")[0]; // Convert to ISO format and extract date part
  return formattedDate; // Return formatted date
};

const Edit_applied_leave = ({ setOpen, itemData, refetch }: any) => {
  const [updateRequest, { data, isSuccess, isLoading, error }] =
    useUpdateRequestMutation();
  const formik = useFormik({
    initialValues: {
      leave_name: itemData?.leave_name as string,
      start_date: transformDateForInput(itemData?.start_date),
      end_date: transformDateForInput(itemData?.end_date),
      notes: itemData?.reason as string,
      type: itemData?.type as string,
    },
    validationSchema: schema,
    onSubmit: async ({ leave_name, notes, start_date, end_date }) => {
      await updateRequest({
        leave_id: itemData?.id,
        name: leave_name,
        start: start_date,
        end: end_date,
        reason: notes,
      });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Successful!";
      toast.success(message, { duration: 5000 });
      setOpen(false);
      refetch();
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
        toast.error(errorData.data.error, { duration: 5000 });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <h2 className="text-center text-[20px] my-3">Leave Actions</h2>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="remaining_leave_days" className={`${styles.label}`}>
            Remaining Leave Days
          </label>
          <input
            name="remaining_leave_days"
            id="remaining_leave_days"
            value={itemData?.remaining_leave_days}
            readOnly
            onChange={handleChange}
            className={`${styles.input} bg-[#00000005]`}
          />
        </div>

        <div>
          <label htmlFor="leave_name" className={`${styles.label}`}>
            Leave Name
          </label>
          <select
            name="leave_name"
            id="leave_name"
            value={values.leave_name}
            onChange={handleChange}
            className={`${styles.input}`}
          >
            {/* <option value="">------</option> */}
            <option value="Compensation Off">Compensation Off</option>
            <option value="Casual Leave">Casual Leave</option>
            <option value="Earned Leave">Earned Leave</option>
            <option value="Sick Leave">Sick Leave</option>
            <option value="Annual Leave">Annual Leave</option>
            <option value="Offsite">Offsite</option>
            {/* <option value="Loss Of Pay">Loss Of Pay</option> */}
            <option value="Annual Leave">Annual Leave</option>
          </select>
          {errors.leave_name && touched.leave_name && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.leave_name}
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
            Reason
          </label>
          <textarea
            id="notes"
            value={values.notes}
            onChange={handleChange}
            className={`w-full text-[14px]  border h-[100px] rounded text-[#6c757d] px-2 outline-none mt-[4px]`}
            placeholder="Add extra notes to support your request"
          />
          {errors.notes && touched.notes && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.notes}
            </span>
          )}
        </div>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button type="submit" className={`${styles.small_btn} `} disabled={isLoading}>
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
        <br />
      </form>
    </div>
  );
};

export default Edit_applied_leave;
