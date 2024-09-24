import { styles } from "../../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  useEntityFullListQuery,
  useEntityListQuery,
  useEntityStoreMutation,
} from "../../../redux/features/sections/entityApi";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Select } from "antd";
import { useEmployeeFullListQuery } from "../../../redux/features/employee/employeeApi";
const { Option } = Select;

const schema = Yup.object().shape({
  name: Yup.string().required("Entity name is required"),
  designation: Yup.string().required("Designation is required"),
  email: Yup.string().email("Invalid email address"),
  // .required("Email is required"),
  phone: Yup.string()
    .matches(/^[0-9]+$/, "Phone number must be digits only")
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number can't be longer than 15 digits"),
  // .required("Phone number is required"),
  location: Yup.string(),
});

const AddEntity = ({ setOpen, refetch }: any) => {
  const [reporting_entity_id, setSetReporting_entity_id] = useState("");
  const [head, setHead] = useState("");

  const [entityStore, { data, isSuccess, isLoading, error }] =
    useEntityStoreMutation();
  const formik = useFormik({
    initialValues: {
      name: "",
      designation: "",
      email: "",
      phone: "",
      location: "",
      head_start_date: "",
      head_end_date: "",
    },
    validationSchema: schema,
    onSubmit: async ({
      name,
      designation,
      email,
      phone,
      location,
      head_start_date,
      head_end_date,
    }) => {
      await entityStore({
        name,
        designation,
        email,
        phone,
        location,
        reporting_entity_id: reporting_entity_id,
        head_id: head,
        head_start_date,
        head_end_date,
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

  const { data: entityFullList } = useEntityFullListQuery({});

  console.log(entityFullList);

  const { data: employeeList } = useEmployeeFullListQuery({});

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name" className={`${styles.label}`}>
            Entity Name
          </label>
          <input
            type="text"
            id="name"
            value={values.name}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Entity Name"
          />
          {errors.name && touched.name && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.name}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="designation" className={`${styles.label}`}>
            Designation
          </label>
          <select
            id="designation"
            value={values.designation}
            onChange={handleChange}
            className={`${styles.input}`}
          >
            <option value="">- - - - - -</option>
            <option value="unit">Unit</option>
            <option value="department">Department</option>
            <option value="division">Division</option>
          </select>
          {errors.designation && touched.designation && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.designation}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="email" className={`${styles.label}`}>
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={values.email}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Email Address"
          />
          {errors.email && touched.email && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.email}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="phone" className={`${styles.label}`}>
            Phone Number
          </label>
          <input
            type="tel"
            id="phone"
            value={values.phone}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Phone Number"
          />
          {errors.phone && touched.phone && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.phone}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="location" className={`${styles.label}`}>
            Location
          </label>
          <input
            type="text"
            id="location"
            value={values.location}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Location"
          />
          {errors.location && touched.location && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.location}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="level" className={`${styles.label}`}>
            Select Reporting Entity
          </label>
          <Select
            id="reporting_entity_id"
            style={{ width: "100%" }}
            placeholder="Choose..."
            value={reporting_entity_id}
            onChange={(selectedValue) =>
              setSetReporting_entity_id(selectedValue)
            }
            // onSearch={(searchValue) => setSearchTerm(searchValue)}
          >
            <Option value="">- - - - -</Option>
            {entityFullList?.data &&
              entityFullList?.data.length > 0 &&
              entityFullList.data
                .filter((entity: any) => entity.name != values.name) // Filter out entities with name "ayo"
                .map((entity: any, i: number) => (
                  <Option key={i} value={entity.id}>
                    {entity.name}
                  </Option>
                ))}
          </Select>
        </div>

        {/* <div>
          <label htmlFor="level" className={`${styles.label}`}>
            Select Head
          </label>
          <Select
            id="head"
            style={{ width: "100%" }}
            placeholder="Choose..."
            value={head}
            onChange={(selectedValue) => setHead(selectedValue)}
            // showSearch
          >
            <Option value="">- - - - -</Option>
            {employeeList &&
              employeeList?.length > 0 &&
              employeeList?.map((employee: any, i: number) => (
                <Option key={i} value={employee.id}>
                  {employee.staff_id} - {employee.firstname} {employee.lastname}
                </Option>
              ))}
          </Select>
        </div> */}

        {/* <div className="flex justify-between">
          <div className="w-[45%]">
            <label htmlFor="fromDate" className={`${styles.label}`}>
              Head Start Date
            </label>
            <input
              type="date"
              name="head_start_date"
              id="head_start_date"
              value={values.head_start_date}
              onChange={handleChange}
              className={styles.input}
            />
          </div>
          <div className="w-[45%]">
            <label htmlFor="toDate" className={`${styles.label} `}>
              Head End Date
            </label>
            <input
              type="date"
              name="head_end_date"
              id="head_end_date"
              value={values.head_end_date}
              onChange={handleChange}
              className={`${styles.input}`}
            />
          </div>
        </div> */}

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button type="submit" className={`${styles.small_btn}`}>
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
        <br />
      </form>
    </div>
  );
};

export default AddEntity;
