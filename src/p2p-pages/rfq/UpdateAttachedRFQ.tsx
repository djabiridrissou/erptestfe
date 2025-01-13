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
  suppliers: Yup.array()
    .of(
      Yup.object().shape({
        supplier_id: Yup.string().required("Supplier ID is required."),
        unit_price: Yup.string()
          .required("Unit price is required.")
          .matches(/^\d+(\.\d{1,2})?$/, "Unit price must be a valid number."),
        lead_time: Yup.string().required("Lead time is required."),
        comments: Yup.string().required(), // Comments are optional
      })
    )
    .min(1, "At least one supplier must be provided.")
    .required("Suppliers field is required."),

  doc: Yup.mixed()
    .required("Document is required")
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

const UpdateAttachedRFQ = ({ order, setOpen, refetch }: any) => {
  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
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
      doc: null,
      suppliers: [
        { supplier_id: "", unit_price: "", lead_time: "", comments: "" },
      ],
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const formData = new FormData();

      values.doc.forEach((file: File) => {
        formData.append("files", file);
      });

      formData.append("rfq_id", order._id);
      formData.append("suppliers", JSON.stringify(values.suppliers));

      Swal.fire({
        title: "Attach RFQs for Supplier Comparison",
        text: "You are about to submit RFQ details for comparison. Ensure all information, including documents and reasoning for supplier selection, is accurate. This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#28a745",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, Submit RFQs",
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

  const handleSuppliersChange = (index, value, name) => {
    formik.setFieldValue(`suppliers[${index}].${name}`, value);
  };

  const addSupplier = () => {
    formik.setFieldValue("suppliers", [
      ...formik.values.suppliers,
      { supplier_id: "", unit_price: "", lead_time: "", comments: "" },
    ]);
  };

  const removeSupplier = (index) => {
    const updatedExtras = formik.values.suppliers.filter((_, i) => i !== index);
    formik.setFieldValue("suppliers", updatedExtras);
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
            Update RFQs for PR No.{" "}
            <span className="text-blue-600">{order?.po_req_no}</span>
          </h1>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {values?.suppliers?.map((suplier, index) => (
              <section className="flex gap-3" key={index}>
                <div className="flex flex-col w-11/12 gap-4">
                  <section className="w-full flex gap-4">
                    <div className="w-1/2">
                      <label className={`${styles.label}`}>Supplier</label>{" "}
                      <span className="text-[red]">*</span>
                      <Select
                        id={`supplier_id-${index}`}
                        showSearch
                        value={suplier.supplier_id}
                        onChange={(value) =>
                          handleSuppliersChange(index, value, "supplier_id")
                        }
                        className="w-full"
                        placeholder="Select Supplier"
                        optionFilterProp="children"
                        getPopupContainer={(trigger) => trigger.parentElement}
                      >
                        <Option value="" label="choose">
                          - - - -
                        </Option>
                        {suppliersData?.data &&
                          suppliersData?.data.map((item: any, i: number) => (
                            <Option
                              key={i}
                              value={item?._id}
                              label={`${item.name}`}
                            >
                              {item.name}
                            </Option>
                          ))}
                      </Select>
                    </div>

                    <div className="w-1/2">
                      <label className={`${styles.label}`}>
                        Quotation Unit Price{" "}
                        <span className="text-[red]">*</span>
                      </label>
                      <Input
                        type="number"
                        name="unit_price"
                        value={suplier.unit_price}
                        placeholder="Ex: 30.34"
                        onChange={(e) =>
                          handleSuppliersChange(
                            index,
                            e.target.value,
                            "unit_price"
                          )
                        }
                      />
                    </div>
                  </section>
                  <section className="w-full flex gap-4">
                    <div className="w-1/2">
                      <label className={`${styles.label}`}>
                        Lead Time (In days){" "}
                        <span className="text-[red]">*</span>
                      </label>
                      <Input
                        type="number"
                        name="lead_time"
                        value={suplier.lead_time}
                        placeholder="Ex: 5"
                        onChange={(e) =>
                          handleSuppliersChange(
                            index,
                            e.target.value,
                            "lead_time"
                          )
                        }
                      />
                    </div>

                    <div className="w-1/2">
                      <label className={`${styles.label}`}>
                        Reason for Awarding/Not{" "}
                        <span className="text-[red]">*</span>
                      </label>
                      <TextArea
                        id="comments"
                        name="comments"
                        value={suplier.comments}
                        placeholder="Ex: price competitiveness, delivery lead time, past performance, etc."
                        onChange={(e) =>
                          handleSuppliersChange(
                            index,
                            e.target.value,
                            "comments"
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
                    onClick={() => removeSupplier(index)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={addSupplier}
                  >
                    +
                  </button>
                </div>
              </section>
            ))}

            {Array.isArray(errors.suppliers) && touched.suppliers && (
              <div className="text-red-500 pt-2 block fade-in">
                {errors.suppliers.map((supplierError, index) => (
                  <div key={index}>
                    {Object.entries(supplierError || {}).map(
                      ([field, message]: any) => (
                        <p key={field}>
                          {field}: {message}
                        </p>
                      )
                    )}
                  </div>
                ))}
              </div>
            )}

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="doc" className={`${styles.label}`}>
                  Supporting Document (pdf/image){" "}
                  <span className="text-[red]">*</span>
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
            </section>
            <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
              <button
                type="submit"
                className={`${styles.small_btn} `}
                // disabled={isLoading}
              >
                {false ? "Please wait" : "Submit"}
              </button>
            </div>
            <br />
          </form>
        </div>
      </div>
    </div>
  );
};

export default UpdateAttachedRFQ;
