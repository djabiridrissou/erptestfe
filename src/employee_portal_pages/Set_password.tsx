import { useEffect } from "react";
import { PageTitle } from "../utils/PageTitle";
import { styles } from "../styles";
import { toast } from "react-hot-toast";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useEmployeeSetPasswordMutation } from "../redux/features/employee-portal-api/authApi";
import Loader from "../components/Loader";
import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import { Input } from "antd";
import Swal from "sweetalert2";
import PasswordStrengthIndicator from "../utils/PasswordStrengthIndicator";
// Enhanced password validation with regex
const passwordRules = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9])(?!.*\s).{8,}$/;

const schema = Yup.object().shape({
  staff_id: Yup.string().required("Staff ID is required"),
  password: Yup.string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters")
    .matches(
      passwordRules,
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    ),
  confirm_password: Yup.string()
    .oneOf([Yup.ref("password"), ""], "Passwords must match!")
    .required("Confirm password is required!"),
});

const Set_password = () => {
  PageTitle("Set Password | Employee Activation");

  const activation_staff_id = localStorage.getItem("activation_staff_id");

  const navigate = useNavigate();

  const [setPassword, { data, isLoading, isSuccess, error }] =
    useEmployeeSetPasswordMutation();

  const formik = useFormik({
    initialValues: {
      staff_id: activation_staff_id || "",
      password: "",
      confirm_password: "",
    },
    validationSchema: schema,
    onSubmit: async ({ staff_id, password }) => {
      await setPassword({ staff_id, password });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Password set, Login to continue";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          navigate("/employee");
        }
      });
      localStorage.removeItem("activation_staff_id");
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
          <p className="text-xl text-[#000] font-semibold">Set Your Password</p>
        </div>

        <div className="mx-auto sm:mx-auto sm:w-full sm:max-w-md max-sm:w-[80%]">
          <div className="bg-white py-6 px-3 shadow sm:rounded-lg sm:px-10">
            <form onSubmit={handleSubmit}>
              <div className="w-full mb-3">
                <label htmlFor="staff_id" className={`${styles.label}`}>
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
                <label htmlFor="password" className={`${styles.label} !mb-4`}>
                  Password
                </label>
                <Input.Password
                  id="password"
                  name="password"
                  className={`${styles.input}`}
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.75)" }}
                  placeholder="Enter Password"
                  iconRender={(visible) =>
                    visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                  }
                  value={values.password}
                  onChange={handleChange}
                />
                
                {/* Password Strength Indicator */}
                <PasswordStrengthIndicator password={values.password} />
                
                {errors.password && touched.password && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.password}
                  </span>
                )}
              </div>

              <div className="w-full mb-3">
                <label htmlFor="confirm_password" className={`${styles.label} !mb-4`}>
                  Confirm Password
                </label>
                <Input.Password
                  id="confirm_password"
                  name="confirm_password"
                  className={`${styles.input}`}
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.75)" }}
                  placeholder="Confirm Password"
                  iconRender={(visible) =>
                    visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                  }
                  value={values.confirm_password}
                  onChange={handleChange}
                />
                {errors.confirm_password && touched.confirm_password && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.confirm_password}
                  </span>
                )}
              </div>

              <div className="w-full mt-5">
                <input
                  type="submit"
                  value="Set Password"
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
export default Set_password;