import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect } from "react";
import { useLeaveDecisionMutation } from "../../redux/features/users/leaveApi";
import Swal from "sweetalert2";
useLeaveDecisionMutation;

const schema = Yup.object().shape({
  // start_date: Yup.string().required("Please select start date"),
  // end_date: Yup.string().required("Please select end date"),
  start_date: Yup.date()
    .nullable()
    .typeError("Invalid date format")
    .required("Start date is required"),
  end_date: Yup.date()
    .nullable()
    .min(Yup.ref("start_date"), "To date cannot be earlier than the start date")
    .typeError("Invalid date format")
    .required("End date is required"),
  status: Yup.string().required("Status is required"),
});

const transformDateForInput = (mongoDate: any) => {
  if (!mongoDate) return ""; // Return empty string if no date provided
  const date = new Date(mongoDate); // Create Date object from MongoDB date
  const formattedDate = date.toISOString().split("T")[0]; // Convert to ISO format and extract date part
  return formattedDate; // Return formatted date
};

const EditLeave = ({ setOpen, itemData, refetch }: any) => {
  const [leaveDecision, { data, isSuccess, isLoading, error }] =
    useLeaveDecisionMutation();
  const formik = useFormik({
    initialValues: {
      leave_name: itemData?.leave_name as string,
      start_date: transformDateForInput(itemData?.start_date),
      end_date: transformDateForInput(itemData?.end_date),
      notes: itemData?.reason as string,
      type: itemData?.type as string,
      status: itemData?.status as string,
      reduction: true,
      decision_note: "",
    },
    validationSchema: schema,
    onSubmit: async ({
      type,
      start_date,
      end_date,
      decision_note,
      status,
      reduction,
    }) => {
      const leavePayload: any = {
        leave_id: itemData?._id,
        type,
        decision_note: decision_note,
        start: start_date,
        end: end_date,
        status: status,
      };

      if (status === "approve") {
        leavePayload.reduction = reduction;
      }

      await leaveDecision(leavePayload);
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message =
        `${data?.message ? data?.message : "Completed"}` || "Completed";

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
      <h2 className="text-center text-[20px] my-3">Leave Actions</h2>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="end_date" className={`${styles.label} `}>
            Staff ID
          </label>
          <input
            type="text"
            name="staff_id"
            id="staff_id"
            value={itemData?.staff_id}
            readOnly
            className={`${styles.input} bg-[#00000005]`}
          />
        </div>
        <div>
          <label htmlFor="leave_type" className={`${styles.label}`}>
            Remaining Leave Days
          </label>
          <input
            name="leave_type"
            id="leave_type"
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
            disabled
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
              className={`${styles.input} !border-orange-700`}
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
              className={`${styles.input} !border-orange-700`}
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
            readOnly
            className={`w-full text-[14px]  border h-[100px] rounded text-[#6c757d] px-2 outline-none mt-[4px] bg-[#00000005]`}
            placeholder="Add extra notes to support your request"
          />
          {errors.notes && touched.notes && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.notes}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="type" className={`${styles.label}`}>
            Leave Type
          </label>
          <select
            name="type"
            id="type"
            value={values.type}
            onChange={handleChange}
            className={`${styles.input} !border-orange-700`}
          >
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>

        <div>
          <label htmlFor="status" className={`${styles.label}`}>
            Take Action
          </label>
          <select
            name="status"
            id="status"
            value={values.status}
            onChange={handleChange}
            className={`${styles.input} !border-orange-700`}
          >
            <option value="pending">Pending</option>
            <option value="approve">Approve</option>
            <option value="reject">Reject</option>
          </select>
          {errors.status && touched.status && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.status}
            </span>
          )}
        </div>

        {values.status === "approve" && (
          <div className="flex items-center gap-2 mt-4">
            <input
              type="checkbox"
              name="reduction"
              id="reduction"
              checked={values.reduction}
              onChange={handleChange}
              // required={values.status === "approve"}
              className="w-4 h-4 checked:border-transparent rounded focus:outline-none"
            />
            <label
              htmlFor="reduction"
              className={`${styles.label} !text-orange-700`}
            >
              Deduct from Remaining Leave Days?
            </label>
          </div>
        )}

        <div>
          <label htmlFor="decision_note" className={`${styles.label}`}>
            Decision Note
          </label>
          <textarea
            id="decision_note"
            value={values.decision_note}
            onChange={handleChange}
            className={`w-full text-[14px]  border h-[100px] rounded text-[#6c757d] px-2 outline-none mt-[4px] !border-orange-700`}
            placeholder="Add extra note"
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

export default EditLeave;
