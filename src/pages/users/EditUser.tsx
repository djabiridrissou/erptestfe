import { styles } from "../../styles";
import { Input, Select } from "antd";
const { Option } = Select;
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import {
  useUserPrivilegesQuery,
  useUserUpdateMutation,
} from "../../redux/features/users/userApi";
import Swal from "sweetalert2";
import { useEmployeeFullListQuery } from "@/redux/features/employee/employeeApi";

const schema = Yup.object().shape({
  firstname: Yup.string().required("Please enter first name"),
  lastname: Yup.string().required("Please enter last name"),
  other_names: Yup.string(),
  email: Yup.string()
    .email("Invalid email!")
    .required("Please enter your email"),
  phone: Yup.string().required("Phone number is required!"),
  type: Yup.string().required("Please select user type"),
  poApprovalLimit: Yup.number()
    .nullable()
    .min(0, "PO Approval Limit cannot be negative"),

  expenseApprovalLimit: Yup.number()
    .nullable()
    .min(0, "Expense Approval Limit cannot be negative"),
});

const EditUser = ({ setOpen, itemData, refetch }: any) => {
  const [privilege_ids, setPrivilege_ids] = useState(itemData?.privileges);

  const { data: employeeList } = useEmployeeFullListQuery({});

  const { data: userPrivileges } = useUserPrivilegesQuery({});
  const [userUpdate, { data, isSuccess, error, isLoading }] =
    useUserUpdateMutation();

  const formik = useFormik({
    initialValues: {
      firstname: (itemData?.firstname as string) || "",
      other_names: (itemData?.other_names as string) || "",
      lastname: (itemData?.lastname as string) || "",
      email: (itemData?.email as string) || "",
      phone: (itemData?.phone as string) || "",
      password: (itemData?.password as string) || "",
      type: (itemData?.type as string) || "",
      ref_staff: itemData?.ref_staff || null,
      poApprovalLimit: (itemData?.poApprovalLimit as number) || 0,
      expenseApprovalLimit: (itemData?.expenseApprovalLimit as number) || 0,
    },
    validationSchema: schema,
    onSubmit: async ({
      firstname,
      lastname,
      other_names,
      email,
      phone,
      type,
      ref_staff,
      poApprovalLimit,
      expenseApprovalLimit,
    }) => {
      await userUpdate({
        idToEdit: itemData?._id,
        firstname,
        lastname,
        other_names,
        email,
        phone,
        type,
        ref_staff,
        privilege_ids: privilege_ids,
        poApprovalLimit,
        expenseApprovalLimit,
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
  const { errors, touched, values, handleChange, handleSubmit, setValues } =
    formik;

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
            <option value="CHIEF EXECUTIVE OFFICER">
              CHIEF EXECUTIVE OFFICER
            </option>
            <option value="FINANCIAL CONTROLLER">FINANCIAL CONTROLLER</option>
            <option value="PROCUREMENT MANAGER">PROCUREMENT MANAGER</option>
            <option value="CONSTRUCTION MANAGER">CONSTRUCTION MANAGER</option>
            <option value="WORK SHOP SUPERVISOR">WORK SHOP SUPERVISOR</option>
            <option value="CONSTRUCTION SUPERVISOR">
              CONSTRUCTION SUPERVISOR
            </option>
            <option value="QA/QC INSPECTOR">QA/QC INSPECTOR</option>
            <option value="HEALTH & SAFETY OFFICER">
              HEALTH & SAFETY OFFICER
            </option>
            <option value="FABRICATION SUPERVISOR">
              FABRICATION SUPERVISOR
            </option>
            <option value="STRUCTURAL SUPERVISOR">STRUCTURAL SUPERVISOR</option>
            <option value="MECHANICAL SUPERVISOR">MECHANICAL SUPERVISOR</option>
            <option value="PIPING SUPERVISOR">PIPING SUPERVISOR</option>
          </select>
          {errors.type && touched.type && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.type}
            </span>
          )}
        </div>

        <div className="">
          <label htmlFor="stock_location" className={`${styles.label}`}>
            Associated Staff Member
            <span className="text-gray-900 ml-3 font-mono italic text-xs">
              (Optional)
            </span>
          </label>
          <Select
            showSearch
            placeholder="Select Employee"
            optionFilterProp="label"
            style={{
              width: "100%",
            }}
            value={values.ref_staff}
            onChange={(value) => {
              setValues((prev) => ({
                ...prev,
                ref_staff: value,
              }));
            }}
            filterOption={(input, option) =>
              (option?.label as string)
                ?.toLowerCase()
                ?.includes(input.toLowerCase())
            }
          >
            <Option value="" label="choose">
              - - - -
            </Option>
            {employeeList &&
              employeeList.length > 0 &&
              employeeList.map((employee: any, i: number) => (
                <Option
                  key={i}
                  value={employee.id}
                  label={`${employee.staff_id} - ${employee.firstname} ${employee.lastname}`}
                >
                  {employee.staff_id} -{" "}
                  {employee.firstname + " " + employee.lastname}
                </Option>
              ))}
          </Select>
          {errors.ref_staff && touched.ref_staff && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.ref_staff as string}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="privileges">Privileges</label>
          <Select
            mode="multiple"
            showSearch
            id="privileges"
            style={{ width: "100%" }}
            placeholder="Choose..."
            value={privilege_ids}
            onChange={(selectedOptions) => {
              if (selectedOptions.includes("all")) {
                if (privilege_ids.length === userPrivileges.data.length) {
                  setPrivilege_ids([]); // Deselect all
                } else {
                  setPrivilege_ids(userPrivileges.data.map((p: any) => p.id)); // Select all
                }
              } else {
                setPrivilege_ids(selectedOptions);
              }
            }}
            optionFilterProp="label"
            filterOption={(input, option: any) =>
              option?.label.toLowerCase().includes(input.toLowerCase())
            }
          >
            <Option key="all" value="all" label="Select All">
              <strong>Select All</strong>
            </Option>
            {userPrivileges &&
              userPrivileges.data !== null &&
              userPrivileges.data.map((privilege: any) => (
                <Option
                  key={privilege.id}
                  value={privilege.id}
                  label={privilege.name}
                >
                  {privilege.name}
                </Option>
              ))}
          </Select>
        </div>
        <fieldset className="border border-blue-600 p-4 rounded-md">
          <legend className="text-blue-600 font-bold px-2">
            Approval Limits
          </legend>

          <div className="flex gap-4">
            {/* Purchase Order Approval Limit */}
            <div className="w-1/2">
              <label
                htmlFor="poApprovalLimit"
                className={`${styles.label} text-blue-600 font-bold`}
              >
                Purchase Order Approval Limit (GHS)
              </label>
              <Input
                type="number"
                id="poApprovalLimit"
                value={values.poApprovalLimit}
                onChange={handleChange}
                className={`${styles.input} !border-blue-600`}
                placeholder="Enter PO Approval Limit"
                min={0}
              />
              {errors.poApprovalLimit && touched.poApprovalLimit && (
                <span className="text-red-500 pt-2 block fade-in">
                  {errors.poApprovalLimit}
                </span>
              )}
            </div>

            {/* Expense Approval Limit */}
            <div className="w-1/2">
              <label
                htmlFor="expenseApprovalLimit"
                className={`${styles.label} text-blue-600 font-bold`}
              >
                Expense Approval Limit (GHS)
              </label>
              <Input
                type="number"
                id="expenseApprovalLimit"
                value={values.expenseApprovalLimit}
                onChange={handleChange}
                className={`${styles.input} !border-blue-600`}
                placeholder="Enter Expense Approval Limit"
                min={0}
              />
              {errors.expenseApprovalLimit && touched.expenseApprovalLimit && (
                <span className="text-red-500 pt-2 block fade-in">
                  {errors.expenseApprovalLimit}
                </span>
              )}
            </div>
          </div>
        </fieldset>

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

export default EditUser;
