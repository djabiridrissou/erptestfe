import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import { useLoadEmployeeDataMutation } from "../../redux/features/employee/employeeApi";
import Swal from "sweetalert2";
import { Select } from "antd";
import { useProjectsListQuery } from "../../redux/features/finance/projects";
import { useLoadStockDataMutation } from "../../redux/features/inventory/stock";
const { Option } = Select;

const schema = Yup.object().shape({
  project_id: Yup.string().required(
    "Selecting a project or 'Global Inventory' is required."
  ),
  doc: Yup.mixed()
    .required("Please select a file")
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .xlsx or .csv file",
      (value: any) => {
        if (!value) return true;
        return (
          value &&
          (value.type ===
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
            value.type === "text/csv")
        );
      }
    ),
});

const LoadStock = ({ setOpen, refetch }: any) => {
  const { data: projectsData } = useProjectsListQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
  });

  const [loadStockData, { data, isSuccess, isLoading, error }] =
    useLoadStockDataMutation();

  const formik = useFormik({
    initialValues: { doc: null, project_id: "" },
    validationSchema: schema,
    onSubmit: async () => {
      await loadStockData(values);
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Data Import Completed";

      const { successCount, totalProcessed, errors, errorCount } = data?.data;

      const errorMessage = errors
        ?.map((item) => `Row: ${item.row},  Reason: ${item.message}`)
        .join("<br><hr>");

      const outcome = `
        Total Rows: ${totalProcessed}<br><br>
        Successfully Loaded: ${successCount}<br><br>
        <strong>Failed Records: </strong>${errorCount}<br>
        ${errorMessage || "None"}
      `;

      Swal.fire({
        title: message,
        icon: "success",
        html: outcome,
        // timer: 5000,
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

  const { errors, touched, setFieldValue, setValues, values, handleSubmit } =
    formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <h1 className="text-center text-xl text-[#000] font-extrabold my-3 uppercase">
        Load Stock
      </h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className={`${styles.label}`}>
            Project (Select 'Global Inventory' if not project-specific)
          </label>
          <Select
            id="work_front"
            showSearch
            value={values.project_id}
            onChange={(value) => {
              setFieldValue("project_id", value); // Update form state
            }}
            className="w-full"
            placeholder="Select the project or work front"
            optionFilterProp="children"
          >
            <Option value="" label="choose">
              - - - - - - - - - -
            </Option>
            {projectsData?.data &&
              projectsData?.data.map((item: any, i: number) => (
                <Option
                  key={i}
                  value={item?._id}
                  label={`${item.description} - ${item.code} `}
                >
                  {item.project_code == "JPROJ-001"
                    ? "Global Inventory"
                    : `${item.description} - ${item.project_code}`}
                </Option>
              ))}
          </Select>
          {errors.project_id && touched.project_id && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.project_id as string}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="doc" className={`${styles.label}`}>
            Select XLSX or CSV
          </label>
          <input
            type="file"
            id="doc"
            onChange={(event: any) => {
              setFieldValue("doc", event.currentTarget.files[0]);
            }}
            accept=".xlsx, .csv, .xls"
            className={`w-full text-[14px] bg-transparent border rounded  text-[#6c757d] px-2 py-[6px] outline-none mt-[4px]`}
          />
          {errors.doc && touched.doc && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.doc as string}
            </span>
          )}
        </div>
        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn} `}
            disabled={isLoading}
          >
            {isLoading ? "Importing" : "Import"}
          </button>
        </div>
        <br />
      </form>
    </div>
  );
};

export default LoadStock;
