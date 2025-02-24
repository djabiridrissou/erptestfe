import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect } from "react";
import { Select } from "antd";
const { Option } = Select;
import Swal from "sweetalert2";
import { useFetchSuppliersQuery } from "../../redux/features/finance/suppliers";
import { Input } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useUpdateAttachedRFQtoPRMutation } from "../../redux/features/p2p/rfq";

const schema = Yup.object().shape({
  supplier_id: Yup.string().required("Supplier is required."),
  unit_price: Yup.string()
    .required("Unit price is required.")
    .matches(/^\d+(\.\d{1,2})?$/, "Unit price must be a valid number."),
  lead_time: Yup.string().required("Lead time is required."),
  comments: Yup.string().required("Comments are required."),

  //   doc: Yup.mixed()
  //     .required("Document is required")
  //     .test(
  //       "fileFormat",
  //       "Unsupported file format. Please select a .pdf, .jpg, or .png file",
  //       (values: any) => {
  //         if (!values || values.length === 0) return true;

  //         for (const value of values) {
  //           if (!value || !value.type) return false;

  //           if (
  //             !["application/pdf", "image/jpeg", "image/png"].includes(value.type)
  //           ) {
  //             return false;
  //           }
  //         }
  //         return true;
  //       }
  //     ),
});

const UpdateRfq = ({ order, setOpen, refetch, supplier }) => {
  console.log("supplier", supplier);
  const handleClose = (e) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const [attachRFQ, { data, isSuccess, isLoading, error }] =
    useUpdateAttachedRFQtoPRMutation();

  const formik = useFormik({
    initialValues: {
      supplier_id: (supplier?.supplier_id?._id as string) || "",
      unit_price: (supplier.unit_price as string) || "",
      lead_time: (supplier.lead_time as string) || "",
      comments: (supplier?.comments as string) || "",
      doc: null,
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const formData = new FormData();

      const suppliers = [
        {
          supplier_id: values.supplier_id,
          unit_price: values.unit_price,
          lead_time: values.lead_time,
          comments: values.comments,
          line_id: supplier?._id,
          product_id: supplier?.product_id?._id,
        },
      ];

      //   values.doc.forEach((file) => {
      //     formData.append("files", file);
      //   });
      formData.append("rfq_id", order?._id);
      formData.append("suppliers", JSON.stringify(suppliers));

      Swal.fire({
        title: "Attach RFQ for Supplier Comparison",
        text: "You are about to submit RFQ details for comparison. Ensure all information, including documents and reasoning for supplier selection, is accurate. This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#28a745",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, Submit RFQ",
        cancelButtonText: "Cancel",
        customClass: {
          popup: "swal-custom-popup",
        },
      }).then(async (result) => {
        if (result.isConfirmed) {
          await attachRFQ(formData);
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
  const { errors, touched, values, handleSubmit, handleChange } = formik;

  return (
    <div
      className="fixed inset-0 z-[1001] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
            Update RFQ for PR No.{" "}
            <span className="text-blue-600">{order?.po_req_no}</span>
          </h1>

          <p className="text-red-600 font-bold mb-2">
            Important Notice: The currency associated with the selected supplier
            will be used for the creation of the Purchase Order (PO). Please
            ensure that the unit price provided aligns with the supplier's
            designated currency. Any discrepancies may impact the accuracy of
            the PO and subsequent transactions.
          </p>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className={`${styles.label}`}>Supplier</label>
              <span className="text-[red]">*</span>
              <Select
                showSearch
                value={values.supplier_id}
                onChange={(value) => formik.setFieldValue("supplier_id", value)}
                className="w-full"
                placeholder="Select Supplier"
                optionFilterProp="children"
                getPopupContainer={(trigger) => trigger.parentElement}
              >
                <Option value="" label="choose">
                  - - - -
                </Option>
                {suppliersData?.data &&
                  suppliersData?.data.map((item, i) => (
                    <Option key={i} value={item?._id} label={`${item.name}`}>
                      {item.name} -{" "}
                      <span className="text-black font-bold">
                        ({item.currency})
                      </span>
                    </Option>
                  ))}
              </Select>
              {errors.supplier_id && touched.supplier_id && (
                <div className="text-red-500 pt-2 fade-in">
                  {errors.supplier_id}
                </div>
              )}
            </div>

            <div>
              <label className={`${styles.label}`}>Quotation Unit Price</label>
              <span className="text-[red]">*</span>
              <Input
                type="number"
                name="unit_price"
                value={values.unit_price}
                placeholder="Ex: 30.34"
                onChange={handleChange}
              />
              {errors.unit_price && touched.unit_price && (
                <div className="text-red-500 pt-2 fade-in">
                  {errors.unit_price}
                </div>
              )}
            </div>

            <div>
              <label className={`${styles.label}`}>Lead Time (In days)</label>
              <span className="text-[red]">*</span>
              <Input
                type="number"
                name="lead_time"
                value={values.lead_time}
                placeholder="Ex: 5"
                onChange={handleChange}
              />
              {errors.lead_time && touched.lead_time && (
                <div className="text-red-500 pt-2 fade-in">
                  {errors.lead_time}
                </div>
              )}
            </div>

            <div>
              <label className={`${styles.label}`}>Reason for Awarding</label>
              <span className="text-[red]">*</span>
              <TextArea
                name="comments"
                value={values.comments}
                placeholder="Ex: price competitiveness, delivery lead time, past performance, etc."
                onChange={handleChange}
              />
              {errors.comments && touched.comments && (
                <div className="text-red-500 pt-2 fade-in">
                  {errors.comments}
                </div>
              )}
            </div>

            <div className="hidden">
              <label htmlFor="doc" className={`${styles.label}`}>
                Supporting Document (pdf/image)
                <span className="text-[red]">*</span>
              </label>
              <input
                type="file"
                id="doc"
                multiple
                onChange={(event) => {
                  const files = Array.from(event.currentTarget.files);
                  formik.setFieldValue("doc", files);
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

            <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
              <button
                type="submit"
                className={`${styles.small_btn}`}
                disabled={isLoading}
              >
                {isLoading ? "Please wait" : "Submit"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UpdateRfq;
