import { useState, useEffect } from "react";
import { PageTitle } from "../utils/PageTitle";
import { styles } from "../styles";
import { toast } from "react-hot-toast";
import { useFormik } from "formik";
import * as Yup from "yup";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { Link, useNavigate } from "react-router-dom";
import { useEmployeeLoginMutation } from "../redux/features/employee-portal-api/authApi";
import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import { Input } from "antd";

const schema = Yup.object().shape({
  staff_id: Yup.string().required("Staff ID is required"),
  password: Yup.string().required("Password is required").min(8),
});

const Login = () => {
  PageTitle("Login | Employee");

  const [passwordVisible, setPasswordVisible] = useState(false);
  const [login, { isSuccess, error, data }] = useEmployeeLoginMutation();
  const navigate = useNavigate();

  const visible = {
    display: passwordVisible ? "block" : "none",
  };

  const formik = useFormik({
    initialValues: { staff_id: "", password: "" },
    validationSchema: schema,
    onSubmit: async ({ staff_id, password }) => {
      await login({ staff_id, password });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Login Successful";
      toast.success(message);
      // refetch();
      navigate("/employee-portal");
      window.location.reload();
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
        toast.error(errorData.data.error);
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  return (
    <>
      <div className="min-h-[80vh] bg-gray-50 flex flex-col gap-2 items-center justify-center py-12 sm:px-6 lg:px-4 shadow-sm">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm flex justify-center">
          <img src="/images/jodi-logo.png" alt="" className="w-[103px]" />
        </div>

        <div className="sm:mx-auto sm:w-full sm:max-w-sm flex flex-col justify-center items-center">
          <p className="text-xl text-[#000] font-semibold">
            {" "}
            Welcome to JODI Drilling Services{" "}
          </p>
          <p className="text-xl text-[#000] font-semibold">Employee Portal</p>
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
              <div className="w-full mb-3 relative">
                <label htmlFor="password" className={`${styles.label}`}>
                  Password
                </label>
                <Input.Password
                  id="password"
                  name="password"
                  className={`${styles.input}`}
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.75)" }}
                  placeholder="Enter Your Password"
                  iconRender={(visible: any) =>
                    visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                  }
                  value={values.password}
                  onChange={handleChange}
                />
                {errors.password && touched.password && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.password}
                  </span>
                )}
              </div>

              <div className="w-full mt-5">
                <input
                  type="submit"
                  value="Login"
                  className={`${styles.button}`}
                />
              </div>
              <br />
              <div className="flex justify-between">
                <Link
                  to="/employee/activate-account"
                  className="text-blue-500 hover:text-blue-700"
                >
                  Activate Account
                </Link>
                <Link
                  to="/employee/password-reset/request-otp"
                  className="text-blue-500 hover:text-blue-700"
                >
                  Forgot Password
                </Link>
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

export default Login;
