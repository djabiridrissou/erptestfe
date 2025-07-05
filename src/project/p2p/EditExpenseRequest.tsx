import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input, Switch } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { PageTitle } from "../../utils/PageTitle";
import { useParams } from "react-router-dom";
import { useFetchCostCodesQuery } from "../../redux/features/accounts/chart_of_accounts";
import {
  useCreateRequisitionsMutation,
  useEditRequisitionMutation,
} from "../../redux/features/finance/requisitions";
import { useEmployeeFullListQuery } from "../../redux/features/employee/employeeApi";
import TextArea from "antd/es/input/TextArea";
import { useFetchSuppliersQuery } from "../../redux/features/finance/suppliers";
import { useFetchAssetItemsQuery } from "../../redux/features/finance/assets";
import { useFetchExchageRatessQuery } from "../../redux/features/finance/exchange_rate";
import { formatDate2 } from "../../utils/helperFunction";
import { units } from "../../utils/generalData";

const EditExpenseRequest = ({ setOpen, refetch, itemData }: any) => {
  console.log("itemData", itemData);
  PageTitle("Edit Expense Request");
  const { id: project_id } = useParams();

  const { data: ratesData } = useFetchExchageRatessQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "",
    sortOrder: "",
  });

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const formik = useFormik({
    initialValues: {
      type: (itemData?.type as string) ?? "",
    },
    onSubmit: async (values) => {
      try {
        // Simulate the API call
        // await createPO(payload);
        alert("Purchase order created successfully!");
      } catch (error) {
        console.error("Error submitting purchase order:", error);
        alert("Failed to create purchase order.");
      }
    },
  });

  const { errors, touched, values, setValues, handleChange, handleSubmit } =
    formik;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[70%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
            Edit Expense Requestss
          </h1>

          <br />
          <div className="space-y-4">
            <section className="flex justify-between">
              <div className="w-full">
                <label htmlFor="type" className={`${styles.label}`}>
                  Select Expense Type <span className="text-[red]">*</span>
                </label>
                <Select
                  id="type"
                  showSearch
                  value={values.type}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      type: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select PO type"
                  optionFilterProp="children"
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  <Option value="Compensation" label="Compensation">
                    Compensation
                  </Option>
                  {/* <Option value="Petty Cash" label="Petty Cash & Incidentals">
                    Petty Cash & Incidentals
                  </Option> */}
                  <Option value="Travel" label="Travel">
                    Travels
                  </Option>
                  <Option value="Fuel" label="Fuel">
                    Fuel
                  </Option>
                  <Option value="Job Card" label="Job Card">
                    Job Card Maintenance
                  </Option>
                  <Option value="Other">
                    Other (e.g., rentals, subscriptions, and other services)
                  </Option>
                </Select>
                {errors.type && touched.type && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.type}
                  </span>
                )}
              </div>
            </section>

            {values.type === "Compensation" && (
              <CreateCompensationRequest
                type={values.type}
                project_id={project_id}
                setOpen={setOpen}
                refetch={refetch}
                ratesData={ratesData}
              />
            )}
            {values.type === "Job Card" && (
              <CreateJobCardRequest
                type={values.type}
                project_id={project_id}
                setOpen={setOpen}
                refetch={refetch}
                ratesData={ratesData}
              />
            )}
            {/* {values.type === "Petty Cash" && (
              <CreatePettyCashRequest
                type={values.type}
                project_id={project_id}
                setOpen={setOpen}
                refetch={refetch}
              />
            )} */}
            {values.type === "Travel" && (
              <CreateTravelRequest
                type={values.type}
                project_id={project_id}
                setOpen={setOpen}
                refetch={refetch}
                ratesData={ratesData}
              />
            )}
            {values.type === "Fuel" && (
              <CreateFuelRequest
                type={values.type}
                project_id={project_id}
                setOpen={setOpen}
                refetch={refetch}
                ratesData={ratesData}
              />
            )}

            {values.type === "Other" && (
              <CreateOtherRequest
                type={values.type}
                project_id={project_id}
                setOpen={setOpen}
                refetch={refetch}
                ratesData={ratesData}
                existingData={itemData}
              />
            )}
            <br />
          </div>
        </div>
      </div>
    </div>
  );
};

const fuelSchema = Yup.object().shape({
  currency: Yup.string().required("Currency is required."),
  cc_id: Yup.string().required("Cost Code is required."),
  equipments: Yup.array()
    .of(Yup.string().required("Each equipment ID is required."))
    .min(1, "At least one equipment must be allocated.")
    .required("Equipment(s) to be Allocated is required."),
  expected_hours: Yup.string().required("Usage duration is required."),
  amount: Yup.string().required("Amount is required."),
  from: Yup.date()
    .required("Start date of fuel usage is required")
    .typeError("Invalid date format"),
  to: Yup.date()
    .required("End date of fuel usage is required")
    .min(
      Yup.ref("from"),
      "End date of fuel usage cannot be earlier than the start date"
    )
    .typeError("Invalid date format"),

  doc: Yup.mixed()
    .nullable()
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, or .png file",
      (values: any) => {
        if (!values || values.length === 0) return true;

        for (const value of values) {
          if (!value || !value.type) return false;

          if (
            !["application/pdf", "image/jpeg", "image/png"].includes(value.type)
          ) {
            return false;
          }
        }
        return true;
      }
    ),
});
const CreateFuelRequest = ({
  type,
  project_id,
  setOpen,
  refetch,
  ratesData,
}: any) => {
  const { data: assetRegisterData } = useFetchAssetItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    project_id,
  });
  const { data: costCodes } = useFetchCostCodesQuery({
    page: 1,
    limit: -1,
    sortField: "code",
    sortOrder: "asc",
    searchTerm: "",
    coa_id: "",
  });

  const [createRequest, { data, isSuccess, isLoading, error }] =
    useCreateRequisitionsMutation();

  const formik = useFormik({
    initialValues: {
      currency: "GHS",
      cc_id: "",
      equipments: [],
      expected_hours: "",
      from: "",
      to: "",
      amount: "",
      doc: null,
    },
    validationSchema: fuelSchema,
    onSubmit: async (values) => {
      const details = {
        cc_id: values.cc_id,
        equipments: values.equipments,
        expected_hours: values.expected_hours,
        from: values.from,
        to: values.to,
        amount: values.amount,
      };
      const formData = new FormData();
      if (values.doc && Array.isArray(values.doc)) {
        values.doc.forEach((file: File) => {
          formData.append("files", file);
        });
      }
      formData.append("project_id", project_id);
      formData.append("type", type);
      formData.append("details", JSON.stringify(details) || "");
      formData.append("currency", values.currency);

      Swal.fire({
        title: "Submit Expense Request?",
        text: "You are about to make an expense request. This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, submit the request",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await createRequest(formData);
        }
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
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, setValues, handleChange, handleSubmit } =
    formik;

  return (
    <div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="cc_id" className={`${styles.label}`}>
              Select Cost Code <span className="text-[red]">*</span>
            </label>
            <Select
              id="cc_id"
              showSearch
              value={values.cc_id}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  cc_id: value,
                }));
              }}
              className="w-full"
              placeholder="Select Parent Cost Code E.g Materials	"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {costCodes?.data &&
                costCodes?.data.map((item: any, i: number) => (
                  <Option
                    key={i}
                    value={item?._id}
                    label={`${item.description}`}
                  >
                    {`${item.code}. ` + item.description}
                  </Option>
                ))}
            </Select>
            {errors.cc_id && touched.cc_id && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.cc_id}
              </span>
            )}
          </div>

          <div className="w-1/2">
            <label className={`${styles.label}`}>
              Equipments to be Allocated <span className="text-[red]">*</span>
            </label>
            <Select
              id={`equipments`}
              mode="multiple"
              showSearch
              value={values.equipments}
              onChange={(selectedOptions: any) => {
                if (selectedOptions.includes("")) {
                  // "Select All" selected, include all employees
                  formik.setFieldValue(
                    "equipments",
                    assetRegisterData?.data
                      .map((item: any) => item._id)
                      .concat("")
                  );
                } else {
                  // Regular selection update
                  formik.setFieldValue("equipments", selectedOptions);
                }
              }}
              className="w-full"
              placeholder="Select Equipments"
              optionFilterProp="children"
              getPopupContainer={(trigger) => trigger.parentElement}
            >
              <Option value="" label="Select All">
                Select All
              </Option>
              {assetRegisterData?.data &&
                assetRegisterData?.data.map((item: any, i: number) => (
                  <Option
                    key={i}
                    value={item?._id}
                    label={`${item.asset_name}`}
                  >
                    {`${item.asset_name} (${item.asset_code ?? ""})`}
                  </Option>
                ))}
            </Select>
            {errors.equipments && touched.equipments && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.equipments as string}
              </span>
            )}
          </div>
        </section>

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="expected_hours" className={`${styles.label}`}>
              Usage Duration (Hours)<span className="text-[red]">*</span>
            </label>
            <Input
              type="number"
              id="expected_hours"
              value={values.expected_hours}
              onChange={handleChange}
              placeholder="Ex. 96"
              min={1}
            />
            {errors.expected_hours && touched.expected_hours && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.expected_hours}
              </span>
            )}
          </div>

          <div className="w-1/2">
            <label htmlFor="amount" className={`${styles.label}`}>
              Amount <span className="text-[red]">*</span>
            </label>
            <Input
              type="number"
              id="amount"
              value={values.amount}
              onChange={handleChange}
              placeholder="Ex. 400.98"
            />
            {errors.amount && touched.amount && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.amount}
              </span>
            )}
          </div>
        </section>

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="from" className={styles.label}>
              Start Date of Fuel Usage <span className="text-[red]">*</span>
            </label>
            <input
              type="date"
              id="from"
              className={`${styles.input} !py-[2px] !mt-0 text-[#6c757d] ${
                errors.from && touched.from && "border-red-500"
              }`}
              value={values.from}
              onChange={handleChange}
            />
            {errors.from && touched.from && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.from}
              </span>
            )}
          </div>

          <div className="w-1/2">
            <label htmlFor="to" className={styles.label}>
              End Date of Fuel Usage <span className="text-[red]">*</span>
            </label>
            <input
              type="date"
              id="to"
              className={`${styles.input} !py-[2px] !mt-0 text-[#6c757d] ${
                errors.to && touched.to && "border-red-500"
              }`}
              value={values.to}
              onChange={handleChange}
            />
            {errors.to && touched.to && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.to}
              </span>
            )}
          </div>
        </section>

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="doc" className={`${styles.label}`}>
              Supporting Document (pdf/image){" "}
              {/* <span className="text-[red]">*</span> */}
            </label>
            <input
              type="file"
              id="doc"
              multiple
              onChange={(event: any) => {
                const files = Array.from(event.currentTarget.files);
                formik.setFieldValue("doc", files); // Use formik's setFieldValue
              }}
              accept=".pdf, .jpg, .jpeg, .png"
              className="border hover:border-blue-400 ring-1 transition-all duration-300 w-full rounded-md"
            />
            {errors.doc && touched.doc && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.doc as string}
              </span>
            )}
          </div>
          <div className="w-1/2">
            <label htmlFor="currency" className={`${styles.label}`}>
              Currency
            </label>
            <Select
              id="currency"
              showSearch
              value={values.currency}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  currency: value,
                }));
              }}
              className="w-full"
              placeholder="Select Unit E.g GHS"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {ratesData?.data &&
                ratesData?.data.map((item: any, i: number) => (
                  <Option key={i} value={item?.to} label={`${item.to} `}>
                    {item.to}
                  </Option>
                ))}
            </Select>
            {errors.currency && touched.currency && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.currency}
              </span>
            )}
          </div>{" "}
        </section>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn} `}
            disabled={isLoading}
          >
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
};

const travelSchema = Yup.object().shape({
  currency: Yup.string().required("Currency is required."),
  cc_id: Yup.string().required("Cost Code is required."),
  amount: Yup.string().required("Amount is required."),
  justification: Yup.string().required("Reason/Justification is required."),
  // employees: Yup.array()
  //   .of(Yup.string().required("Each employee ID is required."))
  //   .min(1, "At least one individual must be selected."),
  doc: Yup.mixed()
    .nullable()
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, or .png file",
      (values: any) => {
        if (!values || values.length === 0) return true;

        for (const value of values) {
          if (!value || !value.type) return false;

          if (
            !["application/pdf", "image/jpeg", "image/png"].includes(value.type)
          ) {
            return false;
          }
        }
        return true;
      }
    ),
});

const CreateTravelRequest = ({
  type,
  project_id,
  setOpen,
  refetch,
  ratesData,
}: any) => {
  const { data: costCodes } = useFetchCostCodesQuery({
    page: 1,
    limit: -1,
    sortField: "code",
    sortOrder: "asc",
    searchTerm: "",
    coa_id: "",
  });

  const travelerTypeOptions = [
    { value: "true", label: "Select from staff" }, // in_system: true
    { value: "false", label: "Other" }, // in_system: false
  ];

  const { data: employeeList } = useEmployeeFullListQuery({});

  const [createRequest, { data, isSuccess, isLoading, error }] =
    useCreateRequisitionsMutation();

  const formik = useFormik({
    initialValues: {
      cc_id: "",
      in_system: "true",
      description: "",
      justification: "",
      amount: "",
      employees: [],
      doc: null,
      currency: "GHS",
    },
    validationSchema: travelSchema,
    onSubmit: async (values) => {
      const formData = new FormData();

      if (JSON.parse(values.in_system) && values.employees.length <= 0) {
        Swal.fire({
          title: "Validation Error",
          text: "At least one individual (Traveler) must be selected..",
          icon: "error",
          confirmButtonText: "Ok",
          customClass: {
            popup: "swal-custom-popup",
          },
        });
        return; // Exit submission if validation fails
      }

      if (!JSON.parse(values.in_system) && !values.description) {
        Swal.fire({
          title: "Validation Error",
          text: "Traveler's details required..",
          icon: "error",
          confirmButtonText: "Ok",
          customClass: {
            popup: "swal-custom-popup",
          },
        });
        return; // Exit submission if validation fails
      }

      const details = {
        cc_id: values.cc_id,
        amount: values.amount,
        justification: values.justification,
        individuals: values.employees,
        in_system: values.in_system,
        description: values.description,
      };

      if (values.doc && Array.isArray(values.doc)) {
        values.doc.forEach((file: File) => {
          formData.append("files", file);
        });
      }

      formData.append("project_id", project_id);
      formData.append("type", type);
      formData.append("amount", values.amount.toString());
      formData.append("details", JSON.stringify(details));
      formData.append("currency", values.currency);

      Swal.fire({
        title: "Submit Expense Request?",
        text: "You are about to make an expense request. This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, submit the request",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await createRequest(formData);
            Swal.fire(
              "Success",
              "Expense Request Submitted Successfully",
              "success"
            );
          } catch (error) {
            console.error("Submission failed:", error);
            Swal.fire("Error", "Failed to submit expense request.", "error");
          }
        }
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
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const {
    errors,
    touched,
    values,
    setValues,
    setFieldValue,
    handleChange,
    handleSubmit,
  } = formik;

  return (
    <div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="cc_id" className={`${styles.label}`}>
              Select Cost Code <span className="text-[red]">*</span>
            </label>
            <Select
              id="cc_id"
              showSearch
              value={values.cc_id}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  cc_id: value,
                }));
              }}
              className="w-full"
              placeholder="Select Parent Cost Code E.g Materials	"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {costCodes?.data &&
                costCodes?.data.map((item: any, i: number) => (
                  <Option
                    key={i}
                    value={item?._id}
                    label={`${item.description}`}
                  >
                    {`${item.code}. ` + item.description}
                  </Option>
                ))}
            </Select>
            {errors.cc_id && touched.cc_id && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.cc_id}
              </span>
            )}
          </div>
          <div className="w-1/2">
            <label htmlFor="in_system" className={`${styles.label}`}>
              Who is Traveling?
              <span className="text-[red]">*</span>
            </label>
            <Select
              id="in_system"
              // options={travelerTypeOptions}
              value={values.in_system}
              onChange={(selected) => setFieldValue("in_system", selected)}
              placeholder="Choose traveler type"
              className="w-full"
            >
              {travelerTypeOptions.map((type, i) => (
                <Option key={i} value={type.value} label={type.label}>
                  {type.label}
                </Option>
              ))}
            </Select>
          </div>
        </section>

        <section className="flex justify-between gap-6">
          {values.in_system && JSON.parse(values.in_system) ? (
            <div className="w-1/2">
              <label htmlFor="employees" className={`${styles.label}`}>
                Select Traveler(s)
                <span className="text-[red]">*</span>
              </label>
              <Select
                mode="multiple"
                showSearch
                id="employees"
                style={{ width: "100%" }}
                placeholder="Choose..."
                value={formik.values.employees} // Bind to Formik's employees value
                optionFilterProp="label"
                filterOption={(input, option) =>
                  (option?.label as string)
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                onChange={(selectedOptions: any) => {
                  if (selectedOptions.includes("")) {
                    // "Select All" selected, include all employees
                    formik.setFieldValue(
                      "employees",
                      employeeList
                        .map((employee: any) => employee.id)
                        .concat("")
                    );
                  } else {
                    // Regular selection update
                    formik.setFieldValue("employees", selectedOptions);
                  }
                }}
              >
                {/* "Select All" option */}
                <Option value="" label="Select All">
                  Select All
                </Option>

                {/* Employee options */}
                {employeeList &&
                  employeeList.map((employee: any, i: number) => (
                    <Option
                      key={i}
                      value={employee.id}
                      label={`${employee.staff_id} - ${employee.firstname} ${employee.lastname}`} // Set label for search
                    >
                      {employee.staff_id} - {employee.firstname}{" "}
                      {employee.lastname}
                    </Option>
                  ))}
              </Select>
              {errors.employees && touched.employees && (
                <span className="text-red-500">
                  {errors.employees as string}
                </span>
              )}
            </div>
          ) : (
            <div className="w-1/2">
              <label htmlFor="description" className={`${styles.label}`}>
                Traveler's Details <span className="text-[red]">*</span>
              </label>
              <TextArea
                id="description"
                value={values.description}
                onChange={handleChange}
                placeholder="Enter traveler details e.g., Name: John Doe, Contact: 123456789"
              />
              {errors.description && touched.description && (
                <span className="text-red-500 pt-2 block fade-in">
                  {errors.justification}
                </span>
              )}
            </div>
          )}

          <div className="w-1/2">
            <label htmlFor="justification" className={`${styles.label}`}>
              Reason/Justification <span className="text-[red]">*</span>
            </label>
            <TextArea
              id="justification"
              value={values.justification}
              onChange={handleChange}
              placeholder="Enter Reason Ex. client meeting, training"
            />
            {errors.justification && touched.justification && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.justification}
              </span>
            )}
          </div>
        </section>

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="amount" className={`${styles.label}`}>
              Amount <span className="text-[red]">*</span>
            </label>
            <Input
              type="number"
              id="amount"
              value={values.amount}
              onChange={handleChange}
              placeholder="Ex. 400.98"
            />
            {errors.amount && touched.amount && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.amount}
              </span>
            )}
          </div>
          <div className="w-1/2">
            <label htmlFor="currency" className={`${styles.label}`}>
              Currency
            </label>
            <Select
              id="currency"
              showSearch
              value={values.currency}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  currency: value,
                }));
              }}
              className="w-full"
              placeholder="Select Unit E.g GHS"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {ratesData?.data &&
                ratesData?.data.map((item: any, i: number) => (
                  <Option key={i} value={item?.to} label={`${item.to} `}>
                    {item.to}
                  </Option>
                ))}
            </Select>
            {errors.currency && touched.currency && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.currency}
              </span>
            )}
          </div>{" "}
        </section>

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="doc" className={`${styles.label}`}>
              Supporting Document (pdf/image){" "}
              {/* <span className="text-[red]">*</span> */}
            </label>
            <input
              type="file"
              id="doc"
              multiple
              onChange={(event: any) => {
                const files = Array.from(event.currentTarget.files);
                formik.setFieldValue("doc", files); // Use formik's setFieldValue
              }}
              accept=".pdf, .jpg, .jpeg, .png"
              className="border hover:border-blue-400 ring-1 transition-all duration-300 w-full rounded-md"
            />
            {errors.doc && touched.doc && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.doc as string}
              </span>
            )}
          </div>
          <div className="w-1/2"></div>
        </section>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn} `}
            disabled={isLoading}
          >
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
};

const incidentalsSchema = Yup.object().shape({
  details: Yup.array()
    .of(
      Yup.object().shape({
        cc_id: Yup.string().required("Cost code  is required."),
        amount: Yup.string()
          .required("Amount is required.")
          .matches(/^\d+(\.\d{1,2})?$/, "Amount must be a valid number."),
        justify_provision: Yup.string().required("Justify provision"), // Comments are optional
      })
    )
    .min(1, "At least one expense item must be provided.")
    .required("Expesne item is required."),

  doc: Yup.mixed()
    .nullable()
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, or .png file",
      (values: any) => {
        if (!values || values.length === 0) return true;

        for (const value of values) {
          if (!value || !value.type) return false;

          if (
            !["application/pdf", "image/jpeg", "image/png"].includes(value.type)
          ) {
            return false;
          }
        }
        return true;
      }
    ),
});
const CreatePettyCashRequest = ({
  type,
  project_id,
  setOpen,
  refetch,
}: any) => {
  const { data: costCodes } = useFetchCostCodesQuery({
    page: 1,
    limit: -1,
    sortField: "code",
    sortOrder: "asc",
    searchTerm: "",
    coa_id: "",
  });

  const [createRequest, { data, isSuccess, isLoading, error }] =
    useCreateRequisitionsMutation();

  const formik = useFormik({
    initialValues: {
      details: [{ cc_id: "", justify_provision: "", amount: "" }],
      doc: null,
    },
    validationSchema: incidentalsSchema,
    onSubmit: async (values) => {
      const formData = new FormData();
      if (values.doc && Array.isArray(values.doc)) {
        values.doc.forEach((file: File) => {
          formData.append("files", file);
        });
      }
      formData.append("project_id", project_id);
      formData.append("type", type);
      formData.append("details", JSON.stringify(values.details) || "");

      Swal.fire({
        title: "Submit Expense Request?",
        text: "You are about to make an expense request. This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, submit the request",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await createRequest(formData);
        }
      });
    },
  });

  const handleIncidentalsChange = (index, value, name) => {
    formik.setFieldValue(`details[${index}].${name}`, value);
  };

  const addIncidetal = () => {
    formik.setFieldValue("details", [
      ...formik.values.details,
      { cc_id: "", justify_provision: "", amount: "" },
    ]);
  };

  const removeIncidental = (index) => {
    const updatedExtras = formik.values.details.filter((_, i) => i !== index);
    formik.setFieldValue("details", updatedExtras);
  };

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
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, handleSubmit } = formik;

  return (
    <div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        {values?.details?.map((incidental, index) => (
          <section className="flex gap-3" key={index}>
            <div className="flex flex-col w-11/12 gap-4 border p-2 rounded-md">
              <section className="w-full flex gap-4">
                <div className="w-1/2">
                  <label className={`${styles.label}`}>
                    Select Cost Code <span className="text-[red]">*</span>
                  </label>
                  <Select
                    id={`cc_id-${index}`}
                    showSearch
                    value={incidental.cc_id}
                    onChange={(value) =>
                      handleIncidentalsChange(index, value, "cc_id")
                    }
                    className="w-full"
                    placeholder="Select Parent Cost Code E.g Materials	"
                    optionFilterProp="children" //
                    getPopupContainer={(trigger) => trigger.parentElement} // Add this
                  >
                    <Option value="" label="choose">
                      - - - -
                    </Option>
                    {costCodes?.data &&
                      costCodes?.data.map((item: any, i: number) => (
                        <Option
                          key={i}
                          value={item?._id}
                          label={`${item.description}`}
                        >
                          {`${item.code}. ` + item.description}
                        </Option>
                      ))}
                  </Select>
                </div>

                <div className="w-1/2">
                  <label htmlFor="amount" className={`${styles.label}`}>
                    Amount <span className="text-[red]">*</span>
                  </label>
                  <Input
                    type="number"
                    id="amount"
                    name="amount"
                    value={incidental.amount}
                    onChange={(e) =>
                      handleIncidentalsChange(index, e.target.value, "amount")
                    }
                    placeholder="Ex. 400.98"
                  />
                </div>
              </section>
              <section className="w-full flex gap-4">
                <div className="w-1/2">
                  <label className={`${styles.label}`}>
                    Justify Provision <span className="text-[red]">*</span>
                  </label>
                  <TextArea
                    id="justify_provision"
                    name="justify_provision"
                    value={incidental.justify_provision}
                    placeholder="Enter reason..."
                    onChange={(e) =>
                      handleIncidentalsChange(
                        index,
                        e.target.value,
                        "justify_provision"
                      )
                    }
                  />
                </div>
              </section>
            </div>

            <div className="flex items-center gap-1 mt-4">
              <button
                type="button"
                className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                onClick={() => removeIncidental(index)}
              >
                -
              </button>
              <button
                type="button"
                className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                onClick={addIncidetal}
              >
                +
              </button>
            </div>
          </section>
        ))}

        {Array.isArray(errors.details) && touched.details && (
          <div className="text-red-500 pt-2 block fade-in">
            {errors.details.map((error, index) => (
              <div key={index}>
                {Object.entries(error || {}).map(([field, message]: any) => (
                  <p key={field}>
                    {field}: {message}
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="doc" className={`${styles.label}`}>
              Supporting Document (pdf/image){" "}
              {/* <span className="text-[red]">*</span> */}
            </label>
            <input
              type="file"
              id="doc"
              multiple
              onChange={(event: any) => {
                const files = Array.from(event.currentTarget.files);
                formik.setFieldValue("doc", files); // Use formik's setFieldValue
              }}
              accept=".pdf, .jpg, .jpeg, .png"
              className="border hover:border-blue-400 ring-1 transition-all duration-300 w-full rounded-md"
            />
            {errors.doc && touched.doc && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.doc as string}
              </span>
            )}
          </div>
          <div className="w-1/2"></div>
        </section>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn} `}
            disabled={isLoading}
          >
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
};

const jobCardSchema = Yup.object().shape({
  currency: Yup.string().required("Currency is required."),
  details: Yup.array()
    .of(
      Yup.object().shape({
        cc_id: Yup.string().required("Cost code  is required."),
        amount: Yup.string()
          .required("Amount is required.")
          .matches(/^\d+(\.\d{1,2})?$/, "Amount must be a valid number."),
        equipment_id: Yup.string().required("Equipment is required"),
        description: Yup.string().required("Service description is required"),
      })
    )
    .min(1, "At least one expense item must be provided.")
    .required("Expesne item is required."),

  doc: Yup.mixed()
    .nullable()
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, or .png file",
      (values: any) => {
        if (!values || values.length === 0) return true;

        for (const value of values) {
          if (!value || !value.type) return false;

          if (
            !["application/pdf", "image/jpeg", "image/png"].includes(value.type)
          ) {
            return false;
          }
        }
        return true;
      }
    ),
});
const CreateJobCardRequest = ({
  type,
  project_id,
  setOpen,
  refetch,
  ratesData,
}: any) => {
  const { data: assetRegisterData } = useFetchAssetItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    project_id,
  });

  const { data: costCodes } = useFetchCostCodesQuery({
    page: 1,
    limit: -1,
    sortField: "code",
    sortOrder: "asc",
    searchTerm: "",
    coa_id: "",
  });

  const [createRequest, { data, isSuccess, isLoading, error }] =
    useCreateRequisitionsMutation();

  const formik = useFormik({
    initialValues: {
      currency: "GHS",
      details: [
        {
          cc_id: "",
          equipment_id: "",
          part_replaced: "",
          description: "",
          amount: "",
        },
      ],
      doc: null,
    },
    validationSchema: jobCardSchema,
    onSubmit: async (values) => {
      const formData = new FormData();
      if (values.doc && Array.isArray(values.doc)) {
        values.doc.forEach((file: File) => {
          formData.append("files", file);
        });
      }
      formData.append("project_id", project_id);
      formData.append("type", type);
      formData.append("currency", values.currency);
      formData.append("details", JSON.stringify(values.details) || "");

      Swal.fire({
        title: "Submit Expense Request?",
        text: "You are about to make an expense request. This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, submit the request",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await createRequest(formData);
        }
      });
    },
  });

  const handleIncidentalsChange = (index, value, name) => {
    formik.setFieldValue(`details[${index}].${name}`, value);
  };

  const addIncidetal = () => {
    formik.setFieldValue("details", [
      ...formik.values.details,
      { cc_id: "", justify_provision: "", amount: "" },
    ]);
  };

  const removeIncidental = (index) => {
    const updatedExtras = formik.values.details.filter((_, i) => i !== index);
    formik.setFieldValue("details", updatedExtras);
  };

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
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, setValues, handleSubmit } = formik;

  return (
    <div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        {values?.details?.map((incidental, index) => (
          <section className="flex gap-3" key={index}>
            <div className="flex flex-col w-11/12 gap-4 border p-2 rounded-md">
              <section className="w-full flex gap-4">
                <div className="w-1/2">
                  <label className={`${styles.label}`}>
                    Select Cost Code <span className="text-[red]">*</span>
                  </label>
                  <Select
                    id={`cc_id-${index}`}
                    showSearch
                    value={incidental.cc_id}
                    onChange={(value) =>
                      handleIncidentalsChange(index, value, "cc_id")
                    }
                    className="w-full"
                    placeholder="Select Parent Cost Code E.g Materials	"
                    optionFilterProp="children"
                    getPopupContainer={(trigger) => trigger.parentElement}
                  >
                    <Option value="" label="choose">
                      - - - -
                    </Option>
                    {costCodes?.data &&
                      costCodes?.data.map((item: any, i: number) => (
                        <Option
                          key={i}
                          value={item?._id}
                          label={`${item.description}`}
                        >
                          {`${item.code}. ` + item.description}
                        </Option>
                      ))}
                  </Select>
                </div>

                <div className="w-1/2">
                  <label className={`${styles.label}`}>
                    Select the Equipment <span className="text-[red]">*</span>
                  </label>
                  <Select
                    id={`equipment_id-${index}`}
                    showSearch
                    value={incidental.equipment_id}
                    onChange={(value) =>
                      handleIncidentalsChange(index, value, "equipment_id")
                    }
                    className="w-full"
                    placeholder="Select Equipment"
                    optionFilterProp="children"
                    getPopupContainer={(trigger) => trigger.parentElement}
                  >
                    <Option value="" label="choose">
                      - - - -
                    </Option>
                    {assetRegisterData?.data &&
                      assetRegisterData?.data.map((item: any, i: number) => (
                        <Option
                          key={i}
                          value={item?._id}
                          label={`${item.asset_name}`}
                        >
                          {`${item.asset_name} (${item.asset_code ?? ""})`}
                        </Option>
                      ))}
                  </Select>
                </div>
              </section>
              <section className="w-full flex gap-4">
                <div className="w-1/2">
                  <label htmlFor="part_replaced" className={`${styles.label}`}>
                    Part(s) to be serviced
                    <span className="text-[red]">*</span>
                  </label>
                  <Input
                    type="text"
                    id="part_replaced"
                    name="part_replaced"
                    value={incidental.part_replaced}
                    onChange={(e) =>
                      handleIncidentalsChange(
                        index,
                        e.target.value,
                        "part_replaced"
                      )
                    }
                    placeholder="Ex.  Hydraulic Pump, Tire"
                  />
                </div>

                <div className="w-1/2">
                  <label htmlFor="amount" className={`${styles.label}`}>
                    Amount <span className="text-[red]">*</span>
                  </label>
                  <Input
                    type="number"
                    id="amount"
                    name="amount"
                    value={incidental.amount}
                    onChange={(e) =>
                      handleIncidentalsChange(index, e.target.value, "amount")
                    }
                    placeholder="Ex. 400.98"
                  />
                </div>
              </section>
              <section className="w-full flex gap-4">
                <div className="w-1/2">
                  <label className={`${styles.label}`}>
                    Service Description <span className="text-[red]">*</span>
                  </label>
                  <TextArea
                    id="description"
                    name="description"
                    value={incidental.description}
                    placeholder="E.g Replacing hydraulic pump"
                    onChange={(e) =>
                      handleIncidentalsChange(
                        index,
                        e.target.value,
                        "description"
                      )
                    }
                  />
                </div>
              </section>
            </div>

            <div className="flex items-center gap-1 mt-4">
              <button
                type="button"
                className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                onClick={() => removeIncidental(index)}
              >
                -
              </button>
              <button
                type="button"
                className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                onClick={addIncidetal}
              >
                +
              </button>
            </div>
          </section>
        ))}

        {Array.isArray(errors.details) && touched.details && (
          <div className="text-red-500 pt-2 block fade-in">
            {errors.details.map((error, index) => (
              <div key={index}>
                {Object.entries(error || {}).map(([field, message]: any) => (
                  <p key={field}>
                    {field}: {message}
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="doc" className={`${styles.label}`}>
              Supporting Document (pdf/image){" "}
              {/* <span className="text-[red]">*</span> */}
            </label>
            <input
              type="file"
              id="doc"
              multiple
              onChange={(event: any) => {
                const files = Array.from(event.currentTarget.files);
                formik.setFieldValue("doc", files); // Use formik's setFieldValue
              }}
              accept=".pdf, .jpg, .jpeg, .png"
              className="border hover:border-blue-400 ring-1 transition-all duration-300 w-full rounded-md"
            />
            {errors.doc && touched.doc && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.doc as string}
              </span>
            )}
          </div>
          <div className="w-1/2">
            <label htmlFor="currency" className={`${styles.label}`}>
              Currency
            </label>
            <Select
              id="currency"
              showSearch
              value={values.currency}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  currency: value,
                }));
              }}
              className="w-full"
              placeholder="Select Unit E.g GHS"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {ratesData?.data &&
                ratesData?.data.map((item: any, i: number) => (
                  <Option key={i} value={item?.to} label={`${item.to} `}>
                    {item.to}
                  </Option>
                ))}
            </Select>
            {errors.currency && touched.currency && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.currency}
              </span>
            )}
          </div>{" "}
        </section>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn} `}
            disabled={isLoading}
          >
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
};

const compensationSchema = Yup.object().shape({
  currency: Yup.string().required("Currency is required."),
  type: Yup.string()
    .required("Compensation type is required.")
    .oneOf(
      [
        "Established",
        "Non Established",
        "Non Established Batch",
        "Non Established Employee",
      ],
      "Invalid Compensation Type"
    ),
  cc_id: Yup.string().required("Cost Code is required."),
  amount: Yup.string().required("Amount is required."),
  justification: Yup.string().required("Reason/Justification is required."),
  supplier_id: Yup.string().optional(),
  numberOfWorkedHours: Yup.number()
    .typeError("Total hours worked must be a number.")
    .optional()
    .integer("Total hours worked must be a whole number."),
  doc: Yup.mixed()
    .nullable()
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, or .png file",
      (values: any) => {
        if (!values || values.length === 0) return true;

        for (const value of values) {
          if (!value || !value.type) return false;

          if (
            !["application/pdf", "image/jpeg", "image/png"].includes(value.type)
          ) {
            return false;
          }
        }
        return true;
      }
    ),
});

const CreateCompensationRequest = ({
  type,
  project_id,
  setOpen,
  refetch,
  ratesData,
}: any) => {
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  console.log("selectedEmployee", selectedEmployee);

  const { data: employeeList } = useEmployeeFullListQuery({});

  const { data: costCodes } = useFetchCostCodesQuery({
    page: 1,
    limit: -1,
    sortField: "code",
    sortOrder: "asc",
    searchTerm: "",
    coa_id: "",
  });

  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });
  const [createRequest, { data, isSuccess, isLoading, error }] =
    useCreateRequisitionsMutation();

  const formik = useFormik({
    initialValues: {
      cc_id: "",
      employee_id: "",
      type: "",
      justification: "",
      supplier_id: "",
      numberOfWorkedHours: "",
      amount: "",
      employees: [],
      doc: null,
      currency: "GHS",
    },
    validationSchema: compensationSchema,
    onSubmit: async (values) => {
      const formData = new FormData();

      if (values.type === "Non Established" && !values.supplier_id) {
        Swal.fire({
          title: "Validation Error",
          text: "Supplier is required for Non Established compensation type.",
          icon: "error",
          confirmButtonText: "Ok",
          customClass: {
            popup: "swal-custom-popup",
          },
        });
        return; // Exit submission if validation fails
      }

      if (values.type === "Non Established Batch" && !values.doc) {
        Swal.fire({
          title: "Validation Error",
          text: "Attach Supporting Documents(s)",
          icon: "error",
          confirmButtonText: "Ok",
          customClass: {
            popup: "swal-custom-popup",
          },
        });
        return;
      }

      const details = {
        cc_id: values.cc_id,
        id:
          values.type === "Non Established Batch" || "Non Established Employee"
            ? "Non Established"
            : values.type,
        amount: values.amount,
        numberOfWorkedHours: values.numberOfWorkedHours,
        description: values.justification,
        supplier_id: values.supplier_id || values?.employee_id,
        is_batch: values.type === "Non Established Batch",
      };

      if (values.doc && Array.isArray(values.doc)) {
        values.doc.forEach((file: File) => {
          formData.append("files", file);
        });
      }

      formData.append("project_id", project_id);
      formData.append("type", type);
      formData.append("amount", values.amount.toString());
      formData.append("details", JSON.stringify(details));
      formData.append("currency", values.currency);

      Swal.fire({
        title: "Submit Expense Request?",
        text: "You are about to make an expense request. This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, submit the request",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            console.log(formData);
            await createRequest(formData);
            Swal.fire(
              "Success",
              "Expense Request Submitted Successfully",
              "success"
            );
          } catch (error) {
            console.error("Submission failed:", error);
            Swal.fire("Error", "Failed to submit expense request.", "error");
          }
        }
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
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, setValues, handleChange, handleSubmit } =
    formik;

  // Calculate amount based on wage type
  useEffect(() => {
    if (selectedEmployee) {
      let calculatedAmount = 0;

      if (selectedEmployee.wage_type === "clock_in") {
        calculatedAmount =
          (Number(formik.values.numberOfWorkedHours) || 0) *
          (selectedEmployee.hourly_rate || 0);
      } else {
        calculatedAmount = selectedEmployee.basic_salary || 0;
      }

      formik.setFieldValue("amount", calculatedAmount);
    }
  }, [selectedEmployee, formik.values.numberOfWorkedHours]);

  return (
    <div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="type" className={`${styles.label}`}>
              Compensation Type <span className="text-[red]">*</span>
            </label>
            <Select
              id="type"
              showSearch
              value={values.type}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  type: value,
                }));
              }}
              className="w-full"
              placeholder="Select PO type"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              <Option value="Established" label="Established">
                Established
              </Option>
              <Option value="Non Established" label="Non Establised">
                Non Established (Single Supplier)
              </Option>
              <Option value="Non Established Employee" label="Non Establised">
                Non Established (Employee)
              </Option>
              <Option value="Non Established Batch" label="Non Establised">
                Non Established (Batch)
              </Option>
            </Select>
            {errors.type && touched.type && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.type}
              </span>
            )}
          </div>
          <div className="w-1/2">
            <label htmlFor="cc_id" className={`${styles.label}`}>
              Select Cost Code <span className="text-[red]">*</span>
            </label>
            <Select
              id="cc_id"
              showSearch
              value={values.cc_id}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  cc_id: value,
                }));
              }}
              className="w-full"
              placeholder="Select Parent Cost Code E.g Materials	"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {costCodes?.data &&
                costCodes?.data.map((item: any, i: number) => (
                  <Option
                    key={i}
                    value={item?._id}
                    label={`${item.description}`}
                  >
                    {`${item.code}. ` + item.description}
                  </Option>
                ))}
            </Select>
            {errors.cc_id && touched.cc_id && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.cc_id}
              </span>
            )}
          </div>
        </section>

        {values.type === "Non Established Employee" && (
          <section className="flex justify-between gap-6">
            <div className="w-1/2">
              <label htmlFor="supplier_id" className={`${styles.label}`}>
                Select Employee <span className="text-[red]">*</span>
              </label>
              <Select
                showSearch
                placeholder="Select Employee"
                optionFilterProp="label"
                style={{ width: "100%" }}
                value={formik.values.employee_id}
                onChange={(value, option: any) => {
                  formik.setFieldValue("employee_id", value);
                  setSelectedEmployee(option.item);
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
                {employeeList?.map((employee: any, i: number) => (
                  <Option
                    key={i}
                    value={employee.id}
                    label={`${employee.staff_id} - ${employee.firstname} ${employee.lastname}`}
                    item={employee} // Pass the whole employee object
                  >
                    {employee.staff_id} -{" "}
                    {`${employee.firstname} ${employee.lastname} ${employee.other_names}`}
                  </Option>
                ))}
              </Select>
            </div>
            <div className="w-1/2">
              <label
                htmlFor="numberOfWorkedHours"
                className={`${styles.label}`}
              >
                Total Hours Worked
              </label>
              <Input
                type="number"
                name="numberOfWorkedHours"
                value={values.numberOfWorkedHours}
                placeholder="Enter total hours worked"
                onChange={handleChange}
              />
              {errors.numberOfWorkedHours && touched.numberOfWorkedHours && (
                <span className="text-red-500 pt-2 block fade-in">
                  {errors.numberOfWorkedHours}
                </span>
              )}
            </div>
          </section>
        )}

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="amount" className={`${styles.label}`}>
              Amount <span className="text-[red]">*</span>
            </label>
            <Input
              type="number"
              id="amount"
              value={values.amount}
              onChange={handleChange}
              placeholder="Ex. 400.98"
            />
            {errors.amount && touched.amount && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.amount}
              </span>
            )}
          </div>

          <div className="w-1/2">
            <label htmlFor="justification" className={`${styles.label}`}>
              Description <span className="text-[red]">*</span>
            </label>
            <TextArea
              id="justification"
              value={values.justification}
              onChange={handleChange}
              placeholder="Enter a brief description of the compensation (e.g., Settlement payment for damages)"
            />
            {errors.justification && touched.justification && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.justification}
              </span>
            )}
          </div>
        </section>

        {values.type === "Non Established" && (
          <section className="flex justify-between gap-6">
            <div className="w-1/2">
              <label htmlFor="supplier_id" className={`${styles.label}`}>
                Supplier <span className="text-[red]">*</span>
              </label>
              <Select
                id="supplier_id"
                showSearch
                value={values.supplier_id}
                onChange={(value) => {
                  setValues((prev) => ({
                    ...prev,
                    supplier_id: value,
                  }));
                }}
                className="w-full"
                placeholder="Select Supplier to compensate	"
                optionFilterProp="children"
              >
                <Option value="" label="choose">
                  - - - -
                </Option>
                {suppliersData?.data &&
                  suppliersData?.data.map((item: any, i: number) => (
                    <Option key={i} value={item?._id} label={`${item.name}`}>
                      {item.name}
                    </Option>
                  ))}
              </Select>
              {/* {errors.supplier_id && touched.supplier_id && (
                <span className="text-red-500 pt-2 block fade-in">
                  {errors.supplier_id}
                </span>
              )} */}
            </div>
            <div className="w-1/2"></div>
          </section>
        )}

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="doc" className={`${styles.label}`}>
              Supporting Document (pdf/image){" "}
              {/* <span className="text-[red]">*</span> */}
            </label>
            <input
              type="file"
              id="doc"
              multiple
              onChange={(event: any) => {
                const files = Array.from(event.currentTarget.files);
                formik.setFieldValue("doc", files); // Use formik's setFieldValue
              }}
              accept=".pdf, .jpg, .jpeg, .png"
              className="border hover:border-blue-400 ring-1 transition-all duration-300 w-full rounded-md"
            />
            {errors.doc && touched.doc && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.doc as string}
              </span>
            )}
          </div>
          <div className="w-1/2">
            <label htmlFor="currency" className={`${styles.label}`}>
              Currency
            </label>
            <Select
              id="currency"
              showSearch
              value={values.currency}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  currency: value,
                }));
              }}
              className="w-full"
              placeholder="Select Unit E.g GHS"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {ratesData?.data &&
                ratesData?.data.map((item: any, i: number) => (
                  <Option key={i} value={item?.to} label={`${item.to} `}>
                    {item.to}
                  </Option>
                ))}
            </Select>
            {errors.currency && touched.currency && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.currency}
              </span>
            )}
          </div>{" "}
        </section>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn} `}
            disabled={isLoading}
          >
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>

        <div
          className="border border-gray-200 rounded-md"
          hidden={
            values.type !== "Non Established Employee" || !selectedEmployee
          }
        >
          <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
            {/* Left Column */}
            <div className="space-y-4">
              <p className="text-sm">
                <span className="font-semibold text-black">Full Name:</span>{" "}
                <span className="">
                  {selectedEmployee &&
                    `${selectedEmployee?.firstname} ${selectedEmployee?.lastname} ${selectedEmployee?.other_names}`}
                </span>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-black">Gender:</span>{" "}
                <span className="">{selectedEmployee?.gender}</span>
              </p>

              <p className="text-sm">
                <span className="font-semibold text-black">
                  {selectedEmployee?.wage_type == "clock_in"
                    ? "Hourly Rate:"
                    : "Salary:"}{" "}
                </span>{" "}
                <span className="">
                  {selectedEmployee?.wage_type == "clock_in"
                    ? selectedEmployee?.hourly_rate
                    : selectedEmployee?.basic_salary}
                </span>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-black">
                  Account Number:
                </span>{" "}
                <span className="">
                  {selectedEmployee?.bank_account_number}
                </span>
              </p>

              <p className="text-sm">
                <span className="font-semibold text-black">Postion/Grade:</span>{" "}
                <span className="">{selectedEmployee?.grade_id?.name}</span>
              </p>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <p className="text-sm">
                <span className="font-semibold text-black">Date of Birth:</span>{" "}
                <span className="">
                  {formatDate2(selectedEmployee?.date_of_birth)}
                </span>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-black">Wage Type:</span>{" "}
                <span className="">{selectedEmployee?.wage_type}</span>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-black">
                  Bank Account Name:
                </span>{" "}
                <span className="">{selectedEmployee?.bank_account_name}</span>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-black">Bank Name:</span>{" "}
                <span className="">{selectedEmployee?.bank_id?.name}</span>
              </p>
              <p className="text-sm">
                <span className="font-semibold text-black">Branch Name:</span>{" "}
                <span className="">
                  {selectedEmployee?.bank_branch_id?.name}
                </span>
              </p>
            </div>
          </section>
        </div>
      </form>
    </div>
  );
};

const otherSchema = Yup.object().shape({
  currency: Yup.string().required("Currency is required."),
  supplier_id: Yup.string().required("Supplier is required"),
  details: Yup.array()
    .of(
      Yup.object().shape({
        cc_id: Yup.string().required("Cost code  is required."),
        amount: Yup.string()
          .required("Amount is required.")
          .matches(/^\d+(\.\d{1,2})?$/, "Amount must be a valid number."),
        // quantity: Yup.string()
        //   .required("Quantity is required.")
        //   .matches(/^\d+$/, "Quantity must be a whole number."),

        // unit_price: Yup.string()
        //   .required("Unit price is required.")
        //   .matches(/^\d+(\.\d{1,2})?$/, "Unit price must be a valid number."),
        // uom: Yup.string().required("Unit of measure is required."),
        description: Yup.string().required("Service description is required"),
      })
    )
    .min(1, "At least one expense item must be provided.")
    .required("Expesne item is required."),

  doc: Yup.mixed()
    .nullable()
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, or .png file",
      (values: any) => {
        if (!values || values.length === 0) return true;

        for (const value of values) {
          if (!value || !value.type) return false;

          if (
            !["application/pdf", "image/jpeg", "image/png"].includes(value.type)
          ) {
            return false;
          }
        }
        return true;
      }
    ),
});
const CreateOtherRequest = ({
  type,
  project_id,
  setOpen,
  refetch,
  ratesData,
  existingData,
}: any) => {
  const { data: costCodes } = useFetchCostCodesQuery({
    page: 1,
    limit: -1,
    sortField: "code",
    sortOrder: "asc",
    searchTerm: "",
    coa_id: "",
  });

  console.log("existingData", existingData);
  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const [updateRequest, { data, isSuccess, isLoading, error }] =
    useEditRequisitionMutation();

  const defaultDetail = [
    {
      cc_id: "",
      description: "",
      quantity: 1,
      unit_price: "",
      uom: "",
      amount: "",
    },
  ];

  const transformedDetails = useMemo(() => {
    return (
      existingData?.otherDetails?.map((item) => ({
        cc_id: item.cc_id._id || item.cc_id,
        description: item.description,
        quantity: item.quantity,
        unit_price: String(item.unit_price),
        uom: item.uom,
        amount: String(item.amount),
      })) || defaultDetail
    );
  }, [existingData]);

  const formik = useFormik({
    initialValues: {
      currency: (existingData?.currency as string) || "GHS",
      details: transformedDetails,
      doc: null,
      supplier_id: (existingData?.supplier_id?._id as string) ?? "",
      requireReceipt: existingData.requireReceipt || false,
    },
    validationSchema: otherSchema,
    onSubmit: async (values) => {
      const formData = new FormData();
      if (values.doc && Array.isArray(values.doc)) {
        values.doc.forEach((file: File) => {
          formData.append("files", file);
        });
      }
      formData.append("project_id", project_id);
      formData.append("type", type);
      formData.append("currency", values.currency);
      formData.append("details", JSON.stringify(values.details) || "");
      formData.append("supplier_id", values.supplier_id);
      formData.append("requireReceipt", values.requireReceipt ? "1" : "0");


      Swal.fire({
        title: "Submit Expense Request?",
        text: "You are about to make an expense request. This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, submit the request",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await updateRequest({ formData, id: existingData?._id });
        }
      });
    },
  });

  const handleIncidentalsChange = (index, value, name) => {
    const updatedDetails: any = [...formik.values.details];
    updatedDetails[index][name] = value;

    const quantity = parseFloat(updatedDetails[index].quantity || 0);
    const unit_price = parseFloat(updatedDetails[index].unit_price || 0);

    if (!isNaN(quantity) && !isNaN(unit_price)) {
      updatedDetails[index].amount = (quantity * unit_price).toFixed(2);
    }

    formik.setFieldValue("details", updatedDetails);
  };

  const addIncidetal = () => {
    formik.setFieldValue("details", [
      ...formik.values.details,
      { cc_id: "", justify_provision: "", amount: "" },
    ]);
  };

  const removeIncidental = (index) => {
    const updatedExtras = formik.values.details.filter((_, i) => i !== index);
    formik.setFieldValue("details", updatedExtras);
  };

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
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, setValues, handleSubmit } = formik;

  return (
    <div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        {values?.details?.map((incidental, index) => (
          <section className="flex gap-3" key={index}>
            <div className="flex flex-col w-11/12 gap-4 border p-2 rounded-md">
              <section className="w-full flex gap-4">
                <div className="w-1/2">
                  <label className={`${styles.label}`}>
                    Select Cost Code <span className="text-[red]">*</span>
                  </label>
                  <Select
                    id={`cc_id-${index}`}
                    showSearch
                    value={incidental.cc_id}
                    onChange={(value) =>
                      handleIncidentalsChange(index, value, "cc_id")
                    }
                    className="w-full"
                    placeholder="Select Parent Cost Code E.g Materials	"
                    optionFilterProp="children"
                    getPopupContainer={(trigger) => trigger.parentElement}
                  >
                    <Option value="" label="choose">
                      - - - -
                    </Option>
                    {costCodes?.data &&
                      costCodes?.data.map((item: any, i: number) => (
                        <Option
                          key={i}
                          value={item?._id}
                          label={`${item.description}`}
                        >
                          {`${item.code}. ` + item.description}
                        </Option>
                      ))}
                  </Select>
                </div>

                <div className="w-1/2">
                  <label htmlFor="amount" className={`${styles.label}`}>
                    Quantity <span className="text-[red]">*</span>
                  </label>
                  <Input
                    type="number"
                    id="quantity"
                    name="quantity"
                    value={incidental.quantity}
                    onChange={(e) =>
                      handleIncidentalsChange(index, e.target.value, "quantity")
                    }
                    placeholder="Ex. 1"
                  />
                </div>
              </section>

              <section className="w-full flex gap-4">
                <div className="w-1/2">
                  <label htmlFor="unit" className={`${styles.label}`}>
                    Unit of Measure <span className="text-[red]">*</span>
                  </label>
                  <Select
                    id="uom"
                    showSearch
                    value={incidental.uom}
                    onChange={(value) =>
                      handleIncidentalsChange(index, value, "uom")
                    }
                    className="w-full"
                    placeholder="Select Unit E.g Pieces"
                    optionFilterProp="children"
                  >
                    <Option value="" label="choose">
                      - - - -
                    </Option>
                    {units.map((unit) => (
                      <Option
                        key={unit.value}
                        value={unit.label}
                        label={unit.label}
                      >
                        {unit.label}
                      </Option>
                    ))}
                  </Select>
                </div>
                <div className="w-1/2">
                  <label htmlFor="amount" className={`${styles.label}`}>
                    Unit Price <span className="text-[red]">*</span>
                  </label>
                  <Input
                    type="number"
                    id="unit_price"
                    name="unit_price"
                    value={incidental.unit_price}
                    onChange={(e) =>
                      handleIncidentalsChange(
                        index,
                        e.target.value,
                        "unit_price"
                      )
                    }
                    placeholder="Ex. 40.98"
                  />
                </div>
              </section>

              <section className="w-full flex gap-4">
                <div className="w-1/2">
                  <label htmlFor="amount" className={`${styles.label}`}>
                    Amount <span className="text-[red]">*</span>
                  </label>
                  <Input
                    type="number"
                    id="amount"
                    name="amount"
                    value={incidental.amount}
                    placeholder="Auto-calculated"
                    className="bg-gray-100 cursor-not-allowed"
                    onChange={(e) =>
                      handleIncidentalsChange(index, e.target.value, "amount")
                    }
                    disabled
                  />
                </div>
                <div className="w-1/2">
                  <label className={`${styles.label}`}>
                    Description <span className="text-[red]">*</span>
                  </label>
                  <TextArea
                    id="description"
                    name="description"
                    value={incidental.description}
                    placeholder="E.g., Reason for the expense, details of the service or item"
                    onChange={(e) =>
                      handleIncidentalsChange(
                        index,
                        e.target.value,
                        "description"
                      )
                    }
                  />
                </div>
              </section>
            </div>

            <div className="flex items-center gap-1 mt-4">
              <button
                type="button"
                className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                onClick={() => removeIncidental(index)}
              >
                -
              </button>
              <button
                type="button"
                className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                onClick={addIncidetal}
              >
                +
              </button>
            </div>
          </section>
        ))}

        {Array.isArray(errors.details) && touched.details && (
          <div className="text-red-500 pt-2 block fade-in">
            {errors.details.map((error, index) => (
              <div key={index}>
                {Object.entries(error || {}).map(([field, message]: any) => (
                  <p key={field}>
                    {field}: {message}
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="doc" className={`${styles.label}`}>
              Supporting Document (pdf/image){" "}
              {/* <span className="text-[red]">*</span> */}
            </label>
            <input
              type="file"
              id="doc"
              multiple
              onChange={(event: any) => {
                const files = Array.from(event.currentTarget.files);
                formik.setFieldValue("doc", files); // Use formik's setFieldValue
              }}
              accept=".pdf, .jpg, .jpeg, .png"
              className="border hover:border-blue-400 ring-1 transition-all duration-300 w-full rounded-md"
            />
            {errors.doc && touched.doc && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.doc as string}
              </span>
            )}
          </div>
          <div className="w-1/2">
            <label htmlFor="currency" className={`${styles.label}`}>
              Currency
            </label>
            <Select
              id="currency"
              showSearch
              value={values.currency}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  currency: value,
                }));
              }}
              className="w-full"
              placeholder="Select Unit E.g GHS"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {ratesData?.data &&
                ratesData?.data.map((item: any, i: number) => (
                  <Option key={i} value={item?.to} label={`${item.to} `}>
                    {item.to}
                  </Option>
                ))}
            </Select>
            {errors.currency && touched.currency && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.currency}
              </span>
            )}
          </div>{" "}
        </section>

        <section className="flex justify-between gap-6">
          <div className="w-1/2">
            <label htmlFor="supplier_id" className={`${styles.label}`}>
              Supplier <span className="text-[red]">*</span>
            </label>
            <Select
              id="supplier_id"
              showSearch
              value={values.supplier_id}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  supplier_id: value,
                }));
              }}
              className="w-full"
              placeholder="Select Supplier to compensate	"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {suppliersData?.data &&
                suppliersData?.data.map((item: any, i: number) => (
                  <Option key={i} value={item?._id} label={`${item.name}`}>
                    {item.name}
                  </Option>
                ))}
            </Select>
            {errors.supplier_id && touched.supplier_id && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.supplier_id}
              </span>
            )}
          </div>
          <div className="w-1/2">
            <label htmlFor="requireReceipt" className={`${styles.label}`}>
              Require Goods Receipt <span className="text-[red]">*</span>
            </label>

            <Switch
              checked={values.requireReceipt}
              onChange={(checked) =>
                formik.setFieldValue("requireReceipt", checked)
              }
              className="bg-gray-500 block"
            />

            <p className="text-black text-xs mt-1  font-mono italic">
             NB: Enable this if the items being requested must be physically
              received and confirmed before processing payment or marking the
              request as complete. 
            </p>
          </div>
        </section>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn} `}
            disabled={isLoading}
          >
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditExpenseRequest;
