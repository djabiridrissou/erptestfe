// import { useState, useEffect } from "react";
// import { PageTitle } from "../utils/PageTitle";
// import { styles } from "../styles";
// import { toast } from "react-hot-toast";
// import { useFormik } from "formik";
// import * as Yup from "yup";
// import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
// import { Link, useNavigate } from "react-router-dom";
// import { useLoginMutation } from "../redux/features/auth/authApi";
// import Swal from "sweetalert2";
// import { Input } from "antd";
// import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";

// const schema = Yup.object().shape({
//   email: Yup.string()
//     .email("Invalid email!")
//     .required("Please enter your email"),
//   password: Yup.string().required("Please enter your password!").min(6),
// });

// const Login = () => {
//   PageTitle("Login | Payroll");
//   const [passwordVisible, setPasswordVisible] = useState(false);
//   const [login, { isSuccess, error, data }] = useLoginMutation();
//   const navigate = useNavigate();

//   const visible = {
//     display: passwordVisible ? "block" : "none",
//   };

//   const formik = useFormik({
//     initialValues: { email: "", password: "" },
//     validationSchema: schema,
//     onSubmit: async ({ email, password }) => {
//       await login({ email, password });
//     },
//   });

//   useEffect(() => {
//     if (isSuccess) {
//       const message = `${data?.message}` || "Login Successful!";
//       toast.success(message);
//       setTimeout(() => {
//         navigate("/");
//       }, 2000);
//     }
//     if (error) {
//       if ("data" in error) {
//         const errorData = error as any;
//         Swal.fire({
//           title: "Oops...",
//           text: errorData?.data?.error || "Something went wrong!",
//           icon: "error",
//           // timer: 5000,
//           confirmButtonColor: "#727cf5",
//           showConfirmButton: true,
//         });
//       }
//     }
//   }, [isSuccess, error]);

//   const { errors, touched, values, handleChange, handleSubmit } = formik;

//   return (
//     <>
//       <div className="min-h-[80vh] bg-gray-50 flex flex-col gap-2 items-center justify-center py-12 sm:px-6 lg:px-4 shadow-sm">
//         <div className="sm:mx-auto sm:w-full sm:max-w-sm flex justify-center">
//           <img src="/images/jodi-logo.png" alt="" className="w-[103px]" />
//         </div>

//         <div className="sm:mx-auto sm:w-full sm:max-w-sm flex flex-col justify-center items-center">
//           <p className="text-xl text-[#444] font-bold">
//             Log in to get started.
//           </p>
//         </div>

//         <div className="mx-auto sm:mx-auto sm:w-full sm:max-w-lg max-sm:w-[80%]">
//           <div className="bg-white py-6 px-3 shadow sm:rounded-lg sm:px-10">
//             <form onSubmit={handleSubmit}>
//               <div className="w-full mb-3">
//                 <label htmlFor="email" className={`${styles.label}`}>
//                   Email
//                 </label>
//                 <input
//                   type="email"
//                   name="email"
//                   value={values.email}
//                   onChange={handleChange}
//                   id="email"
//                   placeholder="Enter your email"
//                   className={`${
//                     errors.email && touched.email && "border-red-500 fade-in"
//                   } ${styles.input}`}
//                 />
//                 {errors.email && touched.email && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.email}
//                   </span>
//                 )}
//               </div>
//               <div className="w-full mb-3 relative">
//                 <label htmlFor="password" className={`${styles.label}`}>
//                   Password
//                 </label>
//                 <Input.Password
//                   id="password"
//                   name="password"
//                   className={`${styles.input}`}
//                   style={{ backgroundColor: "rgba(255, 255, 255, 0.75)" }}
//                   placeholder="Enter Your Password"
//                   iconRender={(visible: any) =>
//                     visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
//                   }
//                   value={values.password}
//                   onChange={handleChange}
//                 />

//                 {errors.password && touched.password && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.password}
//                   </span>
//                 )}
//               </div>

//               <div className="w-full mt-5">
//                 <input
//                   type="submit"
//                   value="Login"
//                   className={`${styles.button}`}
//                 />
//               </div>
//               <br />
//               <div className="flex justify-between">
//                 <Link
//                   to="/user/activate-account"
//                   className="text-blue-500 hover:text-blue-700"
//                 >
//                   Activate Account
//                 </Link>
//                 <Link
//                   to="/user/password-reset/request-otp"
//                   className="text-blue-500 hover:text-blue-700"
//                 >
//                   Forgot Password
//                 </Link>
//               </div>
//             </form>
//           </div>
//         </div>
//       </div>
//       <p className="text-[11px] text-center m-[3px]">
//         © 2024, Calculus Solutions Limited
//       </p>
//     </>
//   );
// };

// export default Login;

import { useState, useEffect } from "react";
import { PageTitle } from "../utils/PageTitle";
import { styles } from "../styles";
import { toast } from "react-hot-toast";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, useNavigate } from "react-router-dom";
import { useLoginMutation } from "../redux/features/auth/authApi";
import Swal from "sweetalert2";
import { Input } from "antd";
import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import { company } from "../utils/generalData";

const schema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email!")
    .required("Please enter your email"),
  password: Yup.string().required("Please enter your password!").min(6),
});

const Login = () => {
  PageTitle("Login | JODI Construction ERP");
  const [login, { isSuccess, error, data }] = useLoginMutation();
  const navigate = useNavigate();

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
          confirmButtonColor: "#d97706",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  return (
    <>
      {/* Background with construction pattern */}
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        {/* Geometric background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-orange-500/20 to-transparent"></div>
          <div className="absolute top-1/4 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 left-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        </div>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]"></div>

        <div className="relative z-10 flex flex-col min-h-screen">
          {/* Header */}
          <div className="pt-8 pb-4 text-center">
            <div className="flex flex-col justify-center items-center gap-3 mb-4">
              <div className="sm:mx-auto sm:w-full sm:max-w-sm flex justify-center">
                <img src="/images/jodi-logo.png" alt="" className="w-[103px]" />
              </div>
              <div className="text-left">
                <h1 className="text-3xl font-bold text-white tracking-tight uppercase">
                  {company?.name}
                </h1>
                <p className="text-red-700 text-sm  tracking-wide text-center font-bold">
                  Enterprise Resource Planning
                </p>
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8">
            <div className="w-full max-w-md space-y-8">
              {/* Welcome section */}
              <div className="text-center">
                <h2 className="text-3xl font-bold text-white mb-2">
                  Welcome Back
                </h2>
                <p className="text-slate-400 text-lg">
                  Sign in to access your dashboard
                </p>
              </div>

              {/* Login form */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Email field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-white"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        name="email"
                        value={values.email}
                        onChange={handleChange}
                        id="email"
                        placeholder="Enter your email address"
                        className={`w-full px-4 py-3 bg-white/90 border-2 rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200 ${
                          errors.email && touched.email
                            ? "border-red-400 bg-red-50/90"
                            : "border-white/30 hover:border-red-300"
                        }`}
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        <svg
                          className="w-5 h-5 text-slate-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                          />
                        </svg>
                      </div>
                    </div>
                    {errors.email && touched.email && (
                      <p className="text-red-400 text-sm font-medium flex items-center gap-1">
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Password field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="password"
                      className="block text-sm font-semibold text-white"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Input.Password
                        id="password"
                        name="password"
                        placeholder="Enter your password"
                        value={values.password}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 bg-white/90 border-2 rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200 ${
                          errors.password && touched.password
                            ? "border-red-400"
                            : "border-white/30 hover:border-red-300"
                        }`}
                        iconRender={(visible) =>
                          visible ? (
                            <EyeTwoTone className="text-slate-500" />
                          ) : (
                            <EyeInvisibleOutlined className="text-slate-500" />
                          )
                        }
                      />
                    </div>
                    {errors.password && touched.password && (
                      <p className="text-red-400 text-sm font-medium flex items-center gap-1">
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {/* Submit button */}
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-orange-500/30 shadow-lg"
                  >
                    <span className="flex items-center justify-center gap-2">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                        />
                      </svg>
                      Sign In
                    </span>
                  </button>

                  {/* Links */}
                  <div className="flex flex-col sm:flex-row justify-between gap-4 pt-4 border-t border-white/20">
                    <Link
                      to="/user/activate-account"
                      className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors duration-200 flex items-center gap-1"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                        />
                      </svg>
                      Activate Account
                    </Link>
                    <Link
                      to="/user/password-reset/request-otp"
                      className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors duration-200 flex items-center gap-1"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                      Forgot Password
                    </Link>
                  </div>
                </form>
              </div>

              {/* Additional info */}
              <div className="text-center">
                <p className="text-slate-400 text-sm">
                  Secure access to your management platform
                </p>
              </div>
            </div>
          </div>

           {/* Footer */}
        <div className="py-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <svg className="w-5 h-5 text-slate-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 6a2 2 0 114 0v1H6v-1zm6 0a2 2 0 114 0v1h-4v-1z" clipRule="evenodd" />
            </svg>
            <span className="text-slate-400 text-sm font-medium">Powered by Calculus Solutions</span>
          </div>
          <p className="text-slate-500 text-sm">
            © 2024 {company.name} • All rights reserved
          </p>
        </div>
        </div>
      </div>
    </>
  );
};

export default Login;
