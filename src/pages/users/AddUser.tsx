import { styles } from "../../styles";
import { Select } from "antd";
const { Option } = Select;
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import {
  useUserPrivilegesQuery,
  useUserStoreMutation,
} from "../../redux/features/users/userApi";
import Swal from "sweetalert2";

const schema = Yup.object().shape({
  firstname: Yup.string().required("Please enter first name"),
  lastname: Yup.string().required("Please enter last name"),
  other_names: Yup.string(),
  email: Yup.string()
    .email("Invalid email!")
    .required("Please enter your email"),
  phone: Yup.string().required("Phone number is required!"),
  // password: Yup.string().required("Please enter your password!").min(6),
  type: Yup.string().required("Please select user type"),
});

const AddUser = ({ setOpen, refetch }: any) => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [privilege_ids, setPrivilege_ids] = useState([
    // "6581bd8c266af61af9c92120",
    // "6581bd8c266af61af9c920fc",
    // "6581bd8c266af61af9c92103",
    // "6581bd8c266af61af9c92100",
    // "6581bd8c266af61af9c92110",
    // "6581bd8c266af61af9c92113",
    // "6581bd8c266af61af9c9210d",
    // "6581bd8c266af61af9c92106",
    // "6581bd8c266af61af9c92109",
    // "6581bd8b266af61af9c920f5",
    // "6581bd8c266af61af9c92117",
    // "6581bd8c266af61af9c9211a",
    // "6581bd8c266af61af9c9211d",
  ]);

  const visible = {
    display: passwordVisible ? "block" : "none",
  };

  const { data: userPrivileges } = useUserPrivilegesQuery({});

  const [userStore, { data, isSuccess, isLoading, error }] =
    useUserStoreMutation();
  const formik = useFormik({
    initialValues: {
      firstname: "",
      other_names: "",
      lastname: "",
      email: "",
      // password: "",
      phone: "",
      type: "",
    },
    validationSchema: schema,
    onSubmit: async ({
      firstname,
      lastname,
      other_names,
      email,
      phone,
      // password,
      type,
    }) => {
      console.log(privilege_ids);
      await userStore({
        firstname,
        lastname,
        other_names,
        email,
        phone,
        // password,
        type,
        privilege_ids,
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
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="firstname" className={`${styles.label}`}>
            First Name
          </label>
          <input
            type="text"
            id="firstname"
            value={values.firstname}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter First Name"
          />
          {errors.firstname && touched.firstname && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.firstname}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="lastname" className={`${styles.label}`}>
            Last Name
          </label>
          <input
            type="text"
            id="lastname"
            value={values.lastname}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Last Name "
          />
          {errors.lastname && touched.lastname && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.lastname}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="other_names" className={`${styles.label}`}>
            Other Name
          </label>
          <input
            type="text"
            id="other_names"
            value={values.other_names}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Other Name "
          />
          {errors.other_names && touched.other_names && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.other_names}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="email" className={`${styles.label}`}>
            Email
          </label>
          <input
            type="email"
            id="email"
            value={values.email}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="example@gmail.com "
          />
          {errors.other_names && touched.other_names && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.other_names}
            </span>
          )}
        </div>
        {/* <div className="w-full mb-3 relative">
          <label htmlFor="password" className={`${styles.label}`}>
            Password
          </label>
          <input
            type={!passwordVisible ? "password" : "text"}
            name="password"
            value={values.password}
            onChange={handleChange}
            id="password"
            placeholder="Enter you password"
            className={`${
              errors.password && touched.password && "border-red-500 fade-in"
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
        </div> */}
        <div>
          <label htmlFor="phone" className={`${styles.label}`}>
            Phone Number
          </label>
          <input
            type="text"
            id="phone"
            value={values.phone}
            onChange={handleChange}
            className={`${styles.input}`}
            maxLength={16}
            placeholder="Enter Phone Number"
          />
          {errors.phone && touched.phone && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.phone}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="level" className={`${styles.label}`}>
            Select Role
          </label>
          <select
            name="type"
            id="type"
            value={values.type}
            onChange={handleChange}
            className={`${styles.input}`}
          >
            <option value="">------</option>
            <option value="Admin">Admin</option>
            <option value="User">User</option>
          </select>
          {errors.type && touched.type && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.type}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="privileges">Privileges</label>
          <Select
            mode="multiple"
            id="privileges"
            style={{ width: "100%" }}
            placeholder="Choose..."
            value={privilege_ids}
            onChange={(selectedOptions) => setPrivilege_ids(selectedOptions)}
          >
            {userPrivileges &&
              userPrivileges.data !== null &&
              userPrivileges.data.map((privilege: any, i: number) => (
                <Option key={i} value={privilege.id}>
                  {privilege.name}
                </Option>
              ))}
          </Select>
        </div>
        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button type="submit" className={`${styles.small_btn} `}>
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
        <br />
      </form>
    </div>
  );
};

export default AddUser;
