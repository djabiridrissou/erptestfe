import { useEffect } from "react";
import { PageTitle } from "../utils/PageTitle";
import { styles } from "../styles";
import { toast } from "react-hot-toast";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useEmployeeVerifyOTPMutation } from "../redux/features/employee-portal-api/authApi";
import Loader from "../components/Loader";
import Swal from "sweetalert2";

const schema = Yup.object().shape({
  staff_id: Yup.string().required("Staff ID is required"),
});

const Verify_otp = () => {
  PageTitle("Verify OTP | Employee Activation");
  const navigate = useNavigate();

  const activation_staff_id = localStorage.getItem("activation_staff_id");

  const [verifyOTP, { data, isLoading, isSuccess, error }] =
    useEmployeeVerifyOTPMutation();

  const formik = useFormik({
    initialValues: { staff_id: activation_staff_id || "", otp: "" },
    validationSchema: schema,
    onSubmit: async ({ staff_id, otp }) => {
      await verifyOTP({ staff_id, otp });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Verified";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          navigate("/employee/set-password");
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

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="min-h-[80vh] bg-gray-50 flex flex-col gap-2 items-center justify-center py-12 sm:px-6 lg:px-4 shadow-sm">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm flex justify-center">
          <img src="/images/jodi-logo.png" alt="" className="w-[103px]" />
        </div>

        <div className="sm:mx-auto sm:w-full sm:max-w-sm flex flex-col justify-center items-center">
          <p className="text-xl text-[#000] font-semibold">Verify OTP</p>
        </div>

        <div className="mx-auto sm:mx-auto sm:w-full sm:max-w-md max-sm:w-[80%]">
          <div className="bg-white py-6 px-3 shadow sm:rounded-lg sm:px-10">
            <form onSubmit={handleSubmit}>
              <div className="w-full mb-3">
                <label htmlFor="email" className={`${styles.label}`}>
                  Staff ID
                </label>
                <input
                  type="text"
                  name="staff_id"
                  value={values.staff_id}
                  onChange={handleChange}
                  id="staff_id"
                  placeholder="Enter Staff ID"
                  className={`${
                    errors.staff_id &&
                    touched.staff_id &&
                    "border-red-500 fade-in"
                  } ${styles.input}`}
                />
                {errors.staff_id && touched.staff_id && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.staff_id}
                  </span>
                )}
              </div>
              <div className="w-full mb-3">
                <label htmlFor="email" className={`${styles.label}`}>
                  OTP
                </label>
                <input
                  type="text"
                  name="otp"
                  value={values.otp}
                  onChange={handleChange}
                  id="otp"
                  placeholder="Enter OTP"
                  className={`${
                    errors.otp && touched.otp && "border-red-500 fade-in"
                  } ${styles.input}`}
                />
                {errors.otp && touched.otp && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.otp}
                  </span>
                )}
              </div>
              <div className="w-full mt-5">
                <input
                  type="submit"
                  value="Verify OTP"
                  className={`${styles.button}`}
                />
              </div>
              <br />
            </form>
          </div>
        </div>
      </div>
      <p className="text-[11px] text-center m-[3px]">
        © 2024, Calculus Solutions Limited
      </p>
    </>
  );
};

export default Verify_otp;
