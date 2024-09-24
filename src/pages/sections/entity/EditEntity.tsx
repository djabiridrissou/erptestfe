import { styles } from "../../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Select } from "antd";
const { Option } = Select;
import { useEmployeeFullListQuery } from "../../../redux/features/employee/employeeApi";
import {
  useEntityFullListQuery,
  useEntityUpdateMutation,
} from "../../../redux/features/sections/entityApi";

const schema = Yup.object().shape({
  name: Yup.string().required("Please enter Entity name"),
});

const EditEntity = ({ setOpen, itemData, refetch }: any) => {
  const [reporting_entity_id, setSetReporting_entity_id] = useState(
    itemData?.reporting_entity_id || ""
  );
  console.log(itemData);
  const [head, setHead] = useState(itemData?.current_head_id || "");
  const [EntityUpdate, { data, isSuccess, error, isLoading }] =
    useEntityUpdateMutation();

  const headHistory = itemData?.head_history;
  const head_start_date =
    (headHistory && headHistory[headHistory?.length - 1]?.start) || "";
  const head_end_date =
    (headHistory && headHistory[headHistory?.length - 1]?.end) || "";

  const formik = useFormik({
    initialValues: {
      name: itemData?.name as string,
      designation: itemData?.designation as string,
      email: itemData?.email as string,
      phone: itemData?.phone as string,
      location: itemData?.location as string,
      head_start_date: head_start_date,
      head_end_date: head_end_date,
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
      await EntityUpdate({
        idToEdit: itemData._id,
        name,
        designation,
        email,
        phone,
        location,
        reporting_entity_id,
        head_start_date,
        head_end_date,
      });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "The entity has been updated.";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          setOpen(false);
          refetch();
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
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { data: entityFullList } = useEntityFullListQuery({});

  // const { data: employeeList } = useEmployeeFullListQuery({});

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
        {/* 
        <div>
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
              value={values.head_start_date?.slice(0, 10)}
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
              value={values.head_end_date?.slice(0, 10)}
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

export default EditEntity;
