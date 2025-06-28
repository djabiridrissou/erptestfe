import React, { useState, useEffect } from "react";
import { Input, Select } from "antd";
import { useFormik } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import {
  useUserPrivilegesQuery,
  useUserUpdateMutation,
} from "../../redux/features/users/userApi";
import { useEmployeeFullListQuery } from "@/redux/features/employee/employeeApi";

const { Option, OptGroup } = Select;

// --- Enhanced Validation Schema with Range for Approval Limits ---
const schema = Yup.object().shape({
  firstname: Yup.string().required("First name is required."),
  lastname: Yup.string().required("Last name is required."),
  other_names: Yup.string().optional(),
  email: Yup.string()
    .email("Invalid email format.")
    .required("Email is required."),
  phone: Yup.string().required("Phone number is required."),
  type: Yup.string().required("User role is required."),
  ref_staff: Yup.string().nullable(),

  poApprovalLimit: Yup.object({
    from: Yup.number()
      .min(0, "Must be non-negative.")
      .required("'From' value is required."),
    to: Yup.number()
      .min(0, "Must be non-negative.")
      .required("'To' value is required."),
  }).test(
    "is-po-range-valid",
    '"To" value must be greater than or equal to "From"',
    (value) => !value || value.to >= value.from
  ),
  expenseApprovalLimit: Yup.object({
    from: Yup.number()
      .min(0, "Must be non-negative.")
      .required("'From' value is required."),
    to: Yup.number()
      .min(0, "Must be non-negative.")
      .required("'To' value is required."),
  }).test(
    "is-expense-range-valid",
    '"To" value must be greater than or equal to "From"',
    (value) => !value || value.to >= value.from
  ),
});

const EditUser = ({ setOpen, itemData, refetch }) => {
  const [privilege_ids, setPrivilege_ids] = useState(
    itemData?.privileges || []
  );

  const { data: employeeList } = useEmployeeFullListQuery({});
  const { data: userPrivileges } = useUserPrivilegesQuery({});
  const [userUpdate, { data, isSuccess, error, isLoading }] =
    useUserUpdateMutation();

  const formik = useFormik({
    initialValues: {
      firstname: itemData?.firstname || "",
      lastname: itemData?.lastname || "",
      other_names: itemData?.other_names || "",
      email: itemData?.email || "",
      phone: itemData?.phone || "",
      type: itemData?.type || "",
      ref_staff: itemData?.ref_staff?._id || null,
      // Handle both old (number) and new (object) data structures for limits
      poApprovalLimit: {
        from: itemData?.poApprovalLimit?.from ?? 0,
        to: itemData?.poApprovalLimit?.to ?? itemData?.poApprovalLimit ?? 0,
      },
      expenseApprovalLimit: {
        from: itemData?.expenseApprovalLimit?.from ?? 0,
        to:
          itemData?.expenseApprovalLimit?.to ??
          itemData?.expenseApprovalLimit ??
          0,
      },
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const payload = {
        _id: itemData?._id,
        ...values,
        privilege_ids: privilege_ids,
      };
      await userUpdate({
        payload,
      });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "User updated successfully.";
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

  const { errors, touched, values, handleChange, handleSubmit, setFieldValue } =
    formik;
  const labelStyles = "block text-sm font-medium text-gray-700 mb-1";
  const errorMsgStyles = "text-red-500 text-xs mt-1";

  const groupedPrivileges = userPrivileges?.data?.reduce(
    (acc: any, priv: any) => {
      const [group] = priv.name.split("_");
      if (!acc[group]) acc[group] = [];
      acc[group].push(priv);
      return acc;
    },
    {}
  );

  return (
    <div className="fixed inset-0 z-[1000] flex justify-end bg-black bg-opacity-60">
      <form
        className="w-full max-w-3xl h-full bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out"
        onSubmit={handleSubmit}
      >
        <header className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Edit User Details
          </h2>
          <button
            onClick={() => setOpen(false)}
            className="text-gray-500 hover:text-gray-800 text-2xl"
          >
            ×
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <div className="space-y-6">
            {/* Basic Information */}
            <fieldset className="p-4 border rounded-md">
              <legend className="px-2 text-sm font-semibold text-gray-700">
                Basic Information
              </legend>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="firstname" className={labelStyles}>
                    First Name
                  </label>
                  <Input
                    id="firstname"
                    name="firstname"
                    value={values.firstname}
                    onChange={handleChange}
                  />
                  {errors.firstname && touched.firstname && (
                    <span className={errorMsgStyles}>
                      {errors.firstname as string}
                    </span>
                  )}
                </div>
                <div>
                  <label htmlFor="lastname" className={labelStyles}>
                    Last Name
                  </label>
                  <Input
                    id="lastname"
                    name="lastname"
                    value={values.lastname}
                    onChange={handleChange}
                  />
                  {errors.lastname && touched.lastname && (
                    <span className={errorMsgStyles}>
                      {errors.lastname as string}
                    </span>
                  )}
                </div>
                <div>
                  <label htmlFor="other_names" className={labelStyles}>
                    Other Names
                  </label>
                  <Input
                    id="other_names"
                    name="other_names"
                    value={values.other_names}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </fieldset>

            {/* Contact & Account */}
            <fieldset className="p-4 border rounded-md">
              <legend className="px-2 text-sm font-semibold text-gray-700">
                Contact & Account Details
              </legend>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="email" className={labelStyles}>
                    Email Address
                  </label>
                  <Input
                    id="email"
                    name="email"
                    value={values.email}
                    onChange={handleChange}
                  />
                  {errors.email && touched.email && (
                    <span className={errorMsgStyles}>
                      {errors.email as string}
                    </span>
                  )}
                </div>
                <div>
                  <label htmlFor="phone" className={labelStyles}>
                    Phone Number
                  </label>
                  <Input
                    id="phone"
                    name="phone"
                    value={values.phone}
                    onChange={handleChange}
                  />
                  {errors.phone && touched.phone && (
                    <span className={errorMsgStyles}>
                      {errors.phone as string}
                    </span>
                  )}
                </div>
                <div>
                  <label htmlFor="type" className={labelStyles}>
                    User Role
                  </label>
                  <Select
                    id="type"
                    value={values.type}
                    onChange={(value) => setFieldValue("type", value)}
                    className="w-full"
                  >
                    {/* Add options here */}
                    <Option value="Admin">Admin</Option>
                    <Option value="User">User</Option>
                    <Option value="CHIEF EXECUTIVE OFFICER">
                      CHIEF EXECUTIVE OFFICER
                    </Option>
                    {/* ... Add other roles */}
                  </Select>
                  {errors.type && touched.type && (
                    <span className={errorMsgStyles}>
                      {errors.type as string}
                    </span>
                  )}
                </div>
                <div>
                  <label htmlFor="ref_staff" className={labelStyles}>
                    Associated Staff{" "}
                    <span className="text-gray-400 font-normal">
                      (Optional)
                    </span>
                  </label>
                  <Select
                    id="ref_staff"
                    showSearch
                    placeholder="Select an employee"
                    value={values.ref_staff}
                    onChange={(value) => setFieldValue("ref_staff", value)}
                    className="w-full"
                    optionFilterProp="label"
                  >
                    <Option value="" label="choose">
                      - - - -
                    </Option>
                    {employeeList?.map((employee: any) => (
                      <Option
                        key={employee.id}
                        value={employee.id}
                        label={`${employee.staff_id} - ${employee.firstname} ${employee.lastname}`}
                      >
                        {`${employee.staff_id} - ${employee.firstname} ${employee.lastname}`}
                      </Option>
                    ))}
                  </Select>
                </div>
              </div>
            </fieldset>

            {/* Permissions & Limits */}
            <fieldset className="p-4 border rounded-md">
              <legend className="px-2 text-sm font-semibold text-gray-700">
                Permissions & Limits
              </legend>
              <div className="space-y-4">
                <div className="">
                  <label htmlFor="privileges" className={labelStyles}>
                    Privileges
                  </label>
                  <Select
                    mode="multiple"
                    id="privileges"
                    className="w-full"
                    placeholder="Select user privileges"
                    value={privilege_ids}
                    optionFilterProp="label"
                    allowClear
                    onChange={(selectedOptions) => {
                      if (selectedOptions.includes("all")) {
                        if (
                          privilege_ids.length === userPrivileges.data.length
                        ) {
                          setPrivilege_ids([]); // Deselect all
                        } else {
                          setPrivilege_ids(
                            userPrivileges.data.map((p: any) => p.id)
                          ); // Select all
                        }
                      } else {
                        setPrivilege_ids(selectedOptions);
                      }
                    }}
                  >
                    <Option key="all" value="all" label="Select All">
                      <strong>Select All</strong>
                    </Option>

                    {/* Step 2: Render grouped privileges */}
                    {groupedPrivileges &&
                      Object.entries(groupedPrivileges)?.map(
                        ([groupName, privileges]: any) => (
                          <OptGroup key={groupName} label={groupName}>
                            {privileges.map((priv: any) => (
                              <Option
                                key={priv.id}
                                value={priv.id}
                                label={priv.name}
                              >
                                {priv.name.replace(`${groupName}_`, "")}
                              </Option>
                            ))}
                          </OptGroup>
                        )
                      )}
                  </Select>
                  {/* <Select
                    mode="multiple"
                    id="privileges"
                    className="w-full"
                    placeholder="Select user privileges"
                    value={privilege_ids}
                    // onChange={setPrivilege_ids}
                    optionFilterProp="label"
                    onChange={(selectedOptions) => {
                      if (selectedOptions.includes("all")) {
                        if (
                          privilege_ids.length === userPrivileges.data.length
                        ) {
                          setPrivilege_ids([]); // Deselect all
                        } else {
                          setPrivilege_ids(
                            userPrivileges.data.map((p: any) => p.id)
                          ); // Select all
                        }
                      } else {
                        setPrivilege_ids(selectedOptions);
                      }
                    }}
                  >
                    <Option key="all" value="all" label="Select All">
                      <strong>Select All</strong>
                    </Option>
                    {userPrivileges?.data?.map((privilege: any) => (
                      <Option
                        key={privilege.id}
                        value={privilege.id}
                        label={privilege.name}
                      >
                        {privilege.name}
                      </Option>
                    ))}
                  </Select> */}
                </div>

                {/* PO Approval Limit */}
                <div>
                  <label className={labelStyles}>
                    Purchase Order Approval Limit (GHS)
                  </label>
                  <div className="flex items-center gap-4">
                    <Input.Group compact className="flex-1">
                      <Input
                        style={{ width: "50%" }}
                        type="number"
                        name="poApprovalLimit.from"
                        value={values.poApprovalLimit.from}
                        onChange={handleChange}
                        prefix="From:"
                      />
                      <Input
                        style={{ width: "50%" }}
                        type="number"
                        name="poApprovalLimit.to"
                        value={values.poApprovalLimit.to}
                        onChange={handleChange}
                        prefix="To:"
                      />
                    </Input.Group>
                  </div>
                  {errors.poApprovalLimit &&
                    (touched.poApprovalLimit?.from ||
                      touched.poApprovalLimit?.to) && (
                      <span className={errorMsgStyles}>
                        {(errors.poApprovalLimit as any).to ||
                          (errors.poApprovalLimit as any).from ||
                          (errors.poApprovalLimit as any)}
                      </span>
                    )}
                </div>

                {/* Expense Approval Limit */}
                <div>
                  <label className={labelStyles}>
                    Expense Approval Limit (GHS)
                  </label>
                  <div className="flex items-center gap-4">
                    <Input.Group compact className="flex-1">
                      <Input
                        style={{ width: "50%" }}
                        type="number"
                        name="expenseApprovalLimit.from"
                        value={values.expenseApprovalLimit.from}
                        onChange={handleChange}
                        prefix="From:"
                      />
                      <Input
                        style={{ width: "50%" }}
                        type="number"
                        name="expenseApprovalLimit.to"
                        value={values.expenseApprovalLimit.to}
                        onChange={handleChange}
                        prefix="To:"
                      />
                    </Input.Group>
                  </div>
                  {errors.expenseApprovalLimit &&
                    (touched.expenseApprovalLimit?.from ||
                      touched.expenseApprovalLimit?.to) && (
                      <span className={errorMsgStyles}>
                        {(errors.expenseApprovalLimit as any).to ||
                          (errors.expenseApprovalLimit as any).from ||
                          (errors.expenseApprovalLimit as any)}
                      </span>
                    )}
                </div>
              </div>
            </fieldset>
          </div>
        </main>

        <footer className="p-4 bg-white border-t flex justify-end items-center">
          <button
            type="button"
            className="px-6 py-2 border rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 mr-3"
            onClick={() => setOpen(false)}
          >
            Cancel
          </button>
          <button
            type="submit"
            // onClick={() => handleSubmit()}
            className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#99002E] hover:bg-[#99001B] disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? "Saving..." : "Save Changes"}
          </button>
        </footer>
      </form>
    </div>
  );
};

export default EditUser;

// import { styles } from "../../styles";
// import { Input, Select } from "antd";
// const { Option } = Select;
// import { useFormik } from "formik";
// import * as Yup from "yup";
// import { useEffect, useState } from "react";
// import {
//   useUserPrivilegesQuery,
//   useUserUpdateMutation,
// } from "../../redux/features/users/userApi";
// import Swal from "sweetalert2";
// import { useEmployeeFullListQuery } from "@/redux/features/employee/employeeApi";

// const schema = Yup.object().shape({
//   firstname: Yup.string().required("Please enter first name"),
//   lastname: Yup.string().required("Please enter last name"),
//   other_names: Yup.string(),
//   email: Yup.string()
//     .email("Invalid email!")
//     .required("Please enter your email"),
//   phone: Yup.string().required("Phone number is required!"),
//   type: Yup.string().required("Please select user type"),
//   poApprovalLimit: Yup.number()
//     .nullable()
//     .min(0, "PO Approval Limit cannot be negative"),

//   expenseApprovalLimit: Yup.number()
//     .nullable()
//     .min(0, "Expense Approval Limit cannot be negative"),
// });

// const EditUser = ({ setOpen, itemData, refetch }: any) => {
//   const [privilege_ids, setPrivilege_ids] = useState(itemData?.privileges);

//   const { data: employeeList } = useEmployeeFullListQuery({});

//   const { data: userPrivileges } = useUserPrivilegesQuery({});
//   const [userUpdate, { data, isSuccess, error, isLoading }] =
//     useUserUpdateMutation();

//   const formik = useFormik({
//     initialValues: {
//       firstname: (itemData?.firstname as string) || "",
//       other_names: (itemData?.other_names as string) || "",
//       lastname: (itemData?.lastname as string) || "",
//       email: (itemData?.email as string) || "",
//       phone: (itemData?.phone as string) || "",
//       password: (itemData?.password as string) || "",
//       type: (itemData?.type as string) || "",
//       ref_staff: itemData?.ref_staff || null,
//       poApprovalLimit: (itemData?.poApprovalLimit as number) || 0,
//       expenseApprovalLimit: (itemData?.expenseApprovalLimit as number) || 0,
//     },
//     validationSchema: schema,
//     onSubmit: async ({
//       firstname,
//       lastname,
//       other_names,
//       email,
//       phone,
//       type,
//       ref_staff,
//       poApprovalLimit,
//       expenseApprovalLimit,
//     }) => {
//       await userUpdate({
//         idToEdit: itemData?._id,
//         firstname,
//         lastname,
//         other_names,
//         email,
//         phone,
//         type,
//         ref_staff,
//         privilege_ids: privilege_ids,
//         poApprovalLimit,
//         expenseApprovalLimit,
//       });
//     },
//   });

//   useEffect(() => {
//     if (isSuccess) {
//       const message = `${data?.message}` || "Completed";
//       Swal.fire({
//         title: message,
//         icon: "success",
//         timer: 5000,
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       }).then((result) => {
//         if (result.isConfirmed || result.isDismissed) {
//           refetch();
//           setOpen(false);
//         }
//       });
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
//   const { errors, touched, values, handleChange, handleSubmit, setValues } =
//     formik;

//   return (
//     <div className="fade-in">
//       <div className="flex items-center justify-center fade-in">
//         <img src="/images/jodi-logo.png" alt="" />
//       </div>
//       <form className="space-y-4" onSubmit={handleSubmit}>
//         <div>
//           <label htmlFor="firstname" className={`${styles.label}`}>
//             First Name
//           </label>
//           <input
//             type="text"
//             id="firstname"
//             value={values.firstname}
//             onChange={handleChange}
//             className={`${styles.input}`}
//             placeholder="Enter First Name"
//           />
//           {errors.firstname && touched.firstname && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.firstname}
//             </span>
//           )}
//         </div>
//         <div>
//           <label htmlFor="lastname" className={`${styles.label}`}>
//             Last Name
//           </label>
//           <input
//             type="text"
//             id="lastname"
//             value={values.lastname}
//             onChange={handleChange}
//             className={`${styles.input}`}
//             placeholder="Enter Last Name "
//           />
//           {errors.lastname && touched.lastname && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.lastname}
//             </span>
//           )}
//         </div>

//         <div>
//           <label htmlFor="other_names" className={`${styles.label}`}>
//             Other Name
//           </label>
//           <input
//             type="text"
//             id="other_names"
//             value={values.other_names}
//             onChange={handleChange}
//             className={`${styles.input}`}
//             placeholder="Enter Other Name "
//           />
//           {errors.other_names && touched.other_names && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.other_names}
//             </span>
//           )}
//         </div>
//         <div>
//           <label htmlFor="email" className={`${styles.label}`}>
//             Email
//           </label>
//           <input
//             type="email"
//             id="email"
//             value={values.email}
//             onChange={handleChange}
//             className={`${styles.input}`}
//             placeholder="example@gmail.com "
//           />
//           {errors.other_names && touched.other_names && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.other_names}
//             </span>
//           )}
//         </div>

//         <div>
//           <label htmlFor="phone" className={`${styles.label}`}>
//             Phone Number
//           </label>
//           <input
//             type="text"
//             id="phone"
//             value={values.phone}
//             onChange={handleChange}
//             className={`${styles.input}`}
//             maxLength={16}
//             placeholder="Enter Phone Number"
//           />
//           {errors.phone && touched.phone && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.phone}
//             </span>
//           )}
//         </div>
//         <div>
//           <label htmlFor="level" className={`${styles.label}`}>
//             Select Role
//           </label>
//           <select
//             name="type"
//             id="type"
//             value={values.type}
//             onChange={handleChange}
//             className={`${styles.input}`}
//           >
//             <option value="">------</option>
//             <option value="Admin">Admin</option>
//             <option value="User">User</option>
//             <option value="CHIEF EXECUTIVE OFFICER">
//               CHIEF EXECUTIVE OFFICER
//             </option>
//             <option value="FINANCIAL CONTROLLER">FINANCIAL CONTROLLER</option>
//             <option value="PROCUREMENT MANAGER">PROCUREMENT MANAGER</option>
//             <option value="CONSTRUCTION MANAGER">CONSTRUCTION MANAGER</option>
//             <option value="WORK SHOP SUPERVISOR">WORK SHOP SUPERVISOR</option>
//             <option value="CONSTRUCTION SUPERVISOR">
//               CONSTRUCTION SUPERVISOR
//             </option>
//             <option value="QA/QC INSPECTOR">QA/QC INSPECTOR</option>
//             <option value="HEALTH & SAFETY OFFICER">
//               HEALTH & SAFETY OFFICER
//             </option>
//             <option value="FABRICATION SUPERVISOR">
//               FABRICATION SUPERVISOR
//             </option>
//             <option value="STRUCTURAL SUPERVISOR">STRUCTURAL SUPERVISOR</option>
//             <option value="MECHANICAL SUPERVISOR">MECHANICAL SUPERVISOR</option>
//             <option value="PIPING SUPERVISOR">PIPING SUPERVISOR</option>
//           </select>
//           {errors.type && touched.type && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.type}
//             </span>
//           )}
//         </div>

//         <div className="">
//           <label htmlFor="stock_location" className={`${styles.label}`}>
//             Associated Staff Member
//             <span className="text-gray-900 ml-3 font-mono italic text-xs">
//               (Optional)
//             </span>
//           </label>
//           <Select
//             showSearch
//             placeholder="Select Employee"
//             optionFilterProp="label"
//             style={{
//               width: "100%",
//             }}
//             value={values.ref_staff}
//             onChange={(value) => {
//               setValues((prev) => ({
//                 ...prev,
//                 ref_staff: value,
//               }));
//             }}
//             filterOption={(input, option) =>
//               (option?.label as string)
//                 ?.toLowerCase()
//                 ?.includes(input.toLowerCase())
//             }
//           >
//             <Option value="" label="choose">
//               - - - -
//             </Option>
//             {employeeList &&
//               employeeList.length > 0 &&
//               employeeList.map((employee: any, i: number) => (
//                 <Option
//                   key={i}
//                   value={employee.id}
//                   label={`${employee.staff_id} - ${employee.firstname} ${employee.lastname}`}
//                 >
//                   {employee.staff_id} -{" "}
//                   {employee.firstname + " " + employee.lastname}
//                 </Option>
//               ))}
//           </Select>
//           {errors.ref_staff && touched.ref_staff && (
//             <span className="text-red-500 pt-2 block fade-in">
//               {errors.ref_staff as string}
//             </span>
//           )}
//         </div>

//         <div>
//           <label htmlFor="privileges">Privileges</label>
//           <Select
//             mode="multiple"
//             showSearch
//             id="privileges"
//             style={{ width: "100%" }}
//             placeholder="Choose..."
//             value={privilege_ids}
//             onChange={(selectedOptions) => {
//               if (selectedOptions.includes("all")) {
//                 if (privilege_ids.length === userPrivileges.data.length) {
//                   setPrivilege_ids([]); // Deselect all
//                 } else {
//                   setPrivilege_ids(userPrivileges.data.map((p: any) => p.id)); // Select all
//                 }
//               } else {
//                 setPrivilege_ids(selectedOptions);
//               }
//             }}
//             optionFilterProp="label"
//             filterOption={(input, option: any) =>
//               option?.label.toLowerCase().includes(input.toLowerCase())
//             }
//           >
//             <Option key="all" value="all" label="Select All">
//               <strong>Select All</strong>
//             </Option>
//             {userPrivileges &&
//               userPrivileges.data !== null &&
//               userPrivileges.data.map((privilege: any) => (
//                 <Option
//                   key={privilege.id}
//                   value={privilege.id}
//                   label={privilege.name}
//                 >
//                   {privilege.name}
//                 </Option>
//               ))}
//           </Select>
//         </div>
//         <fieldset className="border border-blue-600 p-4 rounded-md">
//           <legend className="text-blue-600 font-bold px-2">
//             Approval Limits
//           </legend>

//           <div className="flex gap-4">
//             {/* Purchase Order Approval Limit */}
//             <div className="w-1/2">
//               <label
//                 htmlFor="poApprovalLimit"
//                 className={`${styles.label} text-blue-600 font-bold`}
//               >
//                 Purchase Order Approval Limit (GHS)
//               </label>
//               <Input
//                 type="number"
//                 id="poApprovalLimit"
//                 value={values.poApprovalLimit}
//                 onChange={handleChange}
//                 className={`${styles.input} !border-blue-600`}
//                 placeholder="Enter PO Approval Limit"
//                 min={0}
//               />
//               {errors.poApprovalLimit && touched.poApprovalLimit && (
//                 <span className="text-red-500 pt-2 block fade-in">
//                   {errors.poApprovalLimit}
//                 </span>
//               )}
//             </div>

//             {/* Expense Approval Limit */}
//             <div className="w-1/2">
//               <label
//                 htmlFor="expenseApprovalLimit"
//                 className={`${styles.label} text-blue-600 font-bold`}
//               >
//                 Expense Approval Limit (GHS)
//               </label>
//               <Input
//                 type="number"
//                 id="expenseApprovalLimit"
//                 value={values.expenseApprovalLimit}
//                 onChange={handleChange}
//                 className={`${styles.input} !border-blue-600`}
//                 placeholder="Enter Expense Approval Limit"
//                 min={0}
//               />
//               {errors.expenseApprovalLimit && touched.expenseApprovalLimit && (
//                 <span className="text-red-500 pt-2 block fade-in">
//                   {errors.expenseApprovalLimit}
//                 </span>
//               )}
//             </div>
//           </div>
//         </fieldset>

//         <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
//           <button type="submit" className={`${styles.small_btn} `}>
//             {isLoading ? "Please wait" : "Submit"}
//           </button>
//         </div>
//         <br />
//       </form>
//     </div>
//   );
// };

// export default EditUser;
