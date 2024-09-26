import { useState, useEffect } from "react";
import { PageTitle } from "../utils/PageTitle";
import { styles } from "../styles";
import { toast } from "react-hot-toast";
import { useFormik } from "formik";
import * as Yup from "yup";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { Link, useNavigate } from "react-router-dom";
import { useLoginMutation } from "../redux/features/auth/authApi";
import Swal from "sweetalert2";

const schema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email!")
    .required("Please enter your email"),
  password: Yup.string().required("Please enter your password!").min(6),
});

const Login = () => {
  PageTitle("Login | Payroll");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [login, { isSuccess, error, data }] = useLoginMutation();
  const navigate = useNavigate();

  const visible = {
    display: passwordVisible ? "block" : "none",
  };

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema: schema,
    onSubmit: async ({ email, password }) => {
      await login({ email, password });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Login Successful!";
      toast.success(message);
      setTimeout(() => {
        navigate("/");
      }, 2000);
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
    <>
      <div className="min-h-[80vh] bg-gray-50 flex flex-col gap-2 items-center justify-center py-12 sm:px-6 lg:px-4 shadow-sm">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm flex justify-center">
          <img src="/images/jodi-logo.png" alt="" className="w-[103px]" />
        </div>

        <div className="sm:mx-auto sm:w-full sm:max-w-sm flex flex-col justify-center items-center">
          <p className="text-xl text-[#444] font-bold">
            Log in to get started.
          </p>
        </div>

        <div className="mx-auto sm:mx-auto sm:w-full sm:max-w-lg max-sm:w-[80%]">
          <div className="bg-white py-6 px-3 shadow sm:rounded-lg sm:px-10">
            <form onSubmit={handleSubmit}>
              <div className="w-full mb-3">
                <label htmlFor="email" className={`${styles.label}`}>
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={values.email}
                  onChange={handleChange}
                  id="email"
                  placeholder="Enter your email"
                  className={`${
                    errors.email && touched.email && "border-red-500 fade-in"
                  } ${styles.input}`}
                />
                {errors.email && touched.email && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.email}
                  </span>
                )}
              </div>
              <div className="w-full mb-3 relative">
                <label htmlFor="password" className={`${styles.label}`}>
                  Password
                </label>
                <input
                  type={!passwordVisible ? "password" : "text"}
                  name="password"
                  value={values.password}
                  onChange={handleChange}
                  id="password"
                  placeholder="Enter your password"
                  className={`${
                    errors.password &&
                    touched.password &&
                    "border-red-500 fade-in"
                  }  ${styles.input}`}
                />
                {!passwordVisible ? (
                  <AiOutlineEyeInvisible
                    style={visible}
                    className="absolute bottom-[10px] right-2 z-1 cursor-pointer"
                    size={20}
                    onClick={() => setPasswordVisible(true)}
                  />
                ) : (
                  <AiOutlineEye
                    style={visible}
                    className="absolute bottom-[10px] right-2 z-1 cursor-pointer"
                    size={20}
                    onClick={() => setPasswordVisible(false)}
                  />
                )}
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
                  to="/user/activate-account"
                  className="text-blue-500 hover:text-blue-700"
                >
                  Activate Account
                </Link>
                <Link
                  to="/user/password-reset/request-otp"
                  className="text-blue-500 hover:text-blue-700"
                >
                  Forgot Password
                </Link>
              </div>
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
