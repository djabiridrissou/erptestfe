import { styles } from "../../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Select } from "antd";
const { Option } = Select;
import {
  useEntityFullListQuery,
  useEntityUpdateMutation,
} from "../../../redux/features/sections/entityApi";

const schema = Yup.object().shape({
  name: Yup.string().required("Entity name is required"),
  designation: Yup.string().required("Designation is required"),

  from: Yup.string().when("designation", (designation: any, schema) => {
    if (designation == "department") {
      return schema.required(
        "COA Code Start Value is required for departments"
      );
    }
    return schema.notRequired();
  }),

  to: Yup.string().when("designation", (designation: any, schema) => {
    if (designation == "department") {
      return schema
        .required("COA Code End Value is required for departments")
        .test(
          "is-greater-than-from",
          "COA Code End Value must be greater than Start Value",
          function (value) {
            const { from } = this.parent;
            // Convert to numbers for comparison
            return value && from ? Number(value) > Number(from) : true;
          }
        );
    }
    return schema.notRequired();
  }),
});

const EditEntity = ({ setOpen, itemData, refetch }: any) => {
  const [reporting_entity_id, setSetReporting_entity_id] = useState(
    itemData?.reporting_entity_id || ""
  );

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
      from: parseInt(itemData?.from) as number,
      to: parseInt(itemData?.to) as number,
      head_start_date: head_start_date,
      head_end_date: head_end_date,
    },
    validationSchema: schema,
    onSubmit: async ({ name, designation, from, to }) => {
      await EntityUpdate({
        idToEdit: itemData._id,
        name,
        designation,
        from: from.toString(),
        to: to.toString(),
        reporting_entity_id,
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

  const { data: entityFullList } = useEntityFullListQuery({
    designation: "department",
  });

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="designation" className={`${styles.label}`}>
            Designation
          </label>
          <select
            id="designation"
            value={values.designation}
            onChange={handleChange}
            className={`${styles.input} disabled:bg-slate-50`}
            disabled
          >
            <option value="">- - - - - -</option>
            <option value="unit">Unit</option>
            <option value="department">Department</option>
            {/* <option value="division">Division</option> */}
          </select>
          {errors.designation && touched.designation && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.designation}
            </span>
          )}
        </div>
        {values.designation == "unit" && (
          <div>
            <label htmlFor="level" className={`${styles.label}`}>
              Reporting Department
            </label>
            <Select
              showSearch
              disabled
              optionFilterProp="label"
              id="reporting_entity_id"
              style={{ width: "100%" }}
              placeholder="Choose..."
              value={reporting_entity_id}
              onChange={(selectedValue) =>
                setSetReporting_entity_id(selectedValue)
              }
              filterOption={(input, option) =>
                (option?.label as string)
                  ?.toLowerCase()
                  ?.includes(input.toLowerCase())
              }
              // onSearch={(searchValue) => setSearchTerm(searchValue)}
            >
              <Option value="">- - - - -</Option>
              {entityFullList?.data &&
                entityFullList?.data.length > 0 &&
                entityFullList.data
                  .filter(
                    (entity: any) =>
                      entity.name != values.name || entity.designation == "unit"
                  )
                  .map((entity: any, i: number) => (
                    <Option key={i} value={entity.id} label={`${entity.name}`}>
                      {entity.name}
                    </Option>
                  ))}
            </Select>
          </div>
        )}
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

        {values.designation == "department" && (
          <>
            <div>
              <label htmlFor="min" className={`${styles.label}`}>
                Cost Center Code From
              </label>
              <input
                type="number"
                id="from"
                value={values.from}
                onChange={handleChange}
                className={`${styles.input}`}
                placeholder="Enter COA code Start Value"
              />
              {errors.from && touched.from && (
                <span className="text-red-500 pt-2 block fade-in">
                  {errors.from}
                </span>
              )}
            </div>
            <div>
              <label htmlFor="max" className={`${styles.label}`}>
                Cost Center Code To
              </label>
              <input
                type="number"
                id="to"
                value={values.to}
                onChange={handleChange}
                className={`${styles.input}`}
                placeholder="Enter COA code End Value"
              />
              {errors.to && touched.to && (
                <span className="text-red-500 pt-2 block fade-in">
                  {errors.to}
                </span>
              )}
            </div>
          </>
        )}

        {/* <div>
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
        </div> */}
        {/* 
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
        </div> */}

        {/* <div>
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
        </div> */}

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn}`}
            disabled={isLoading}
          >
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
        <br />
      </form>
    </div>
  );
};

export default EditEntity;
