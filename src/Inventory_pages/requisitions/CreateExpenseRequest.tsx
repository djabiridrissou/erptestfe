import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useEffect } from "react";
import Swal from "sweetalert2";
import { PageTitle } from "../../utils/PageTitle";
import { useNaturalAccountSubSubItemsQuery } from "../../redux/features/accounts/chart_of_accounts";
import React from "react";
import TextArea from "antd/es/input/TextArea";
import { useProjectsListQuery } from "../../redux/features/finance/projects";
import { useCreatePurchaseRequestMutation } from "../../redux/features/catalog/requisitons";

const schema = Yup.object().shape({
  parent_cost_item: Yup.string().required("An Expense item is required."),
  expense_amount: Yup.string().required("Amount/Expense value is required."),
  due_date: Yup.date().required("Expected date is required"),
  // work_front: Yup.string().required("Project or work front is required."),
  doc: Yup.mixed()
    .optional()
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, or .png file",
      (value: any) => {
        if (!value) return true;
        return (
          value &&
          ["application/pdf", "image/jpeg", "image/png"].includes(value.type)
        );
      }
    ),
});

const CreateExpenseRequest = ({ setOpen, refetch }: any) => {
  PageTitle("Create Expense Request");

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const { data: accountSubSubItems } = useNaturalAccountSubSubItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "description",
    sortOrder: "asc",
  });

  const { data: projectsData } = useProjectsListQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
  });

  const [createRequest, { data, isSuccess, isLoading, error }] =
    useCreatePurchaseRequestMutation();

  const formik = useFormik({
    initialValues: {
      type: "Expense",
      expense_amount: "",
      work_front: "",
      reason: "",
      due_date: "",
      supplier_id: "",
      priority_level: "Normal",
      doc: "",
      parent_cost_item: "",
      quantity: 1,
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      console.log("docs", values.doc);
      const payload = {
        items: [
          {
            quantity: values.quantity,
            parent_cost_item: values.parent_cost_item,
            projected_price: Number(values.expense_amount),
          },
        ],
        type: values.type,
        project_id: values.work_front,
        due_date: values.due_date,
        description: values.reason,
        priority: values.priority_level,
        doc: values.doc,

        // currency: "USD",
      };
      Swal.fire({
        title: "Submit Purchase Request?",
        text: "You are about to request expense item(s). This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, submit the request",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await createRequest(payload);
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
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen 800px:w-[25%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
            Create Expense Request
          </h1>

          <br />
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="type" className={`${styles.label}`}>
                  Select {values.type} Item{" "}
                  <span className="text-[red]">*</span>
                </label>
                <Select
                  id="parent_cost_item"
                  showSearch
                  value={values.parent_cost_item}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      parent_cost_item: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select Parent Cost Code E.g Steel	"
                  optionFilterProp="children" // Enables filtering based on option text
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  {accountSubSubItems?.data &&
                    accountSubSubItems?.data.map((item: any, i: number) => (
                      <Option
                        key={i}
                        value={item?.id}
                        label={`${item.description}`}
                      >
                        {item.description}
                      </Option>
                    ))}
                </Select>
                {errors.parent_cost_item && touched.parent_cost_item && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.parent_cost_item}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label htmlFor="expense_amount" className={`${styles.label}`}>
                  Expense Value/Amount <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="expense_amount"
                  value={values.expense_amount}
                  onChange={handleChange}
                  placeholder="Ex. 4000"
                  min={1}
                />
                {errors.expense_amount && touched.expense_amount && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.expense_amount}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="due_date" className={styles.label}>
                  Due / Expected Date <span className="text-[red]">*</span>
                </label>
                <input
                  type="date"
                  id="due_date"
                  className={`${styles.input} !py-[2px] !mt-0 text-[#6c757d] ${
                    errors.due_date && touched.due_date && "border-red-500"
                  }`}
                  value={values.due_date}
                  onChange={handleChange}
                />
                {errors.due_date && touched.due_date && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.due_date}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="Priority Level" className={`${styles.label}`}>
                  Priority Level
                </label>
                <Select
                  id="priority_level"
                  showSearch
                  value={values.priority_level}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      priority_level: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select Priority Level"
                  optionFilterProp="children"
                >
                  {/* <Option value="" label="choose">
                    - - - -
                  </Option> */}
                  <Option value="Normal" label="choose">
                    Normal
                  </Option>
                  <Option value="Urgent" label="choose">
                    Urgent
                  </Option>
                  <Option value="Critical" label="choose">
                    Critical
                  </Option>
                </Select>
                {errors.priority_level && touched.priority_level && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.priority_level}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="reason" className={`${styles.label}`}>
                  Reason/Justification for Expense
                </label>
                <TextArea
                  id="reason"
                  value={values.reason}
                  onChange={handleChange}
                  placeholder="Enter Reason"
                />
                {errors.reason && touched.reason && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.reason}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label htmlFor="doc" className={`${styles.label}`}>
                  Supporting Document (pdf/image)
                </label>
                <Input
                  type="file"
                  id="doc"
                  // multiple
                  name={values.doc}
                  onChange={(event: any) => {
                    setFieldValue("doc", event.currentTarget.files[0]);
                  }}
                  accept=".pdf, .jpg, .jpeg, .png"
                />
                {errors.doc && touched.doc && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.doc as string}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2 hidden">
                <label htmlFor="work_front" className={`${styles.label}`}>
                  Project/Work Front <span className="text-[red]">*</span>
                </label>
                <Select
                  id="work_front"
                  showSearch
                  value={values.work_front}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      work_front: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select the project or work front"
                  optionFilterProp="children"
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  {projectsData?.data &&
                    projectsData?.data.map((item: any, i: number) => (
                      <Option
                        key={i}
                        value={item?._id}
                        label={`${item.description} - ${item.code} `}
                      >
                        {item.description} - {item.project_code}
                      </Option>
                    ))}
                </Select>
                {errors.work_front && touched.work_front && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.work_front}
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
            <br />
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateExpenseRequest;
