import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect } from "react";
import { Select } from "antd";
const { Option } = Select;
import Swal from "sweetalert2";
import { useFetchSuppliersQuery } from "../../redux/features/finance/suppliers";
import { Input } from "antd";
import TextArea from "antd/es/input/TextArea";
import { useAttachRFQtoPRMutation } from "../../redux/features/p2p/rfq";
import { styles } from "../../styles";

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
    .required("Supporting Document(s) required")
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

const AttachRFQ = ({ order, setOpen, refetch }: any) => {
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
    useAttachRFQtoPRMutation();

  const formik = useFormik({
    initialValues: {
      doc: null,
      suppliers:
        order?.items
          ?.filter((item) => item.approved !== false)
          .map((item) => ({
            item: item?.product_id,
            item_id: item._id,
            supplier_id: "",
            unit_price: "",
            lead_time: "",
            comments: "",
            files: null,
          })) || [],
    },

    validationSchema: schema,
    onSubmit: async (values) => {
      const formData = new FormData();

      values.doc.forEach((file: File) => {
        formData.append("files", file);
      });

      formData.append("po_req_id", order._id);

      formData.append("suppliers", JSON.stringify(values.suppliers));

      Swal.fire({
        title: "Attach RFQs for Supplier Comparison",
        text: "You are about to submit RFQ details for evaluation. Ensure all information, including documents and reasoning for supplier selection, is accurate. This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#28a745",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, Submit RFQs",
        cancelButtonText: "Cancel",
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await attachRFQ(formData);
            Swal.fire(
              "Submitted!",
              "Your RFQs have been successfully submitted.",
              "success"
            );
          } catch (error) {
            console.error("Error submitting RFQs:", error);
            Swal.fire(
              "Error!",
              "There was an issue submitting your RFQs. Please try again.",
              "error"
            );
          }
        }
      });
    },

    // onSubmit: async (values) => {
    //   const formData = new FormData();

    //   values.doc.forEach((file: File) => {
    //     formData.append("files", file);
    //   });

    //   formData.append("po_req_id", order._id);
    //   formData.append("suppliers", JSON.stringify(values.suppliers));

    //   Swal.fire({
    //     title: "Attach RFQs for Supplier Comparison",
    //     text: "You are about to submit RFQ details for evaluation. Ensure all information, including documents and reasoning for supplier selection, is accurate. This action cannot be undone.",
    //     icon: "warning",
    //     showCancelButton: true,
    //     confirmButtonColor: "#28a745",
    //     cancelButtonColor: "#d33",
    //     confirmButtonText: "Yes, Submit RFQs",
    //     cancelButtonText: "Cancel",
    //   }).then(async (result) => {
    //     if (result.isConfirmed) {
    //       console.log("formData", {
    //         po_req_id: order?._id,
    //         suppliers: values.suppliers,
    //       });
    //       await attachRFQ({
    //         po_req_id: order?._id,
    //         suppliers: values.suppliers,
    //       });
    //     }
    //   });
    // },
  });

  const handleSuppliersChange = (index: number, value: any, name: string) => {
    formik.setFieldValue(`suppliers[${index}].${name}`, value);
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
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, setFieldValue, handleSubmit } = formik;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[80%] flex flex-col justify-between bg-white overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
            Attach RFQs Responses for PR No.{" "}
            <span className="text-blue-600">{order?.po_req_no}</span>
          </h1>

          <p className="text-red-600 font-bold mb-2">
            Important Notice: The currency associated with the selected supplier will be
            used for the creation of the Purchase Order (PO). Please ensure that
            the unit price provided aligns with the supplier's designated
            currency. Any discrepancies may impact the accuracy of the PO and
            subsequent transactions.
          </p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {values.suppliers.map((supplier, index) => (
              <section
                className="flex gap-3 p-2 border rounded-md shadow-sm"
                key={index}
              >
                <div className="w-9/12">
                  <div className="flex flex-col w-11/12 gap-4">
                    <section className="w-full flex gap-4">
                      <div className="w-1/2">
                        <label className="font-medium">Supplier</label>
                        <span className="text-[red]">*</span>
                        <Select
                          id={`supplier_id-${index}`}
                          showSearch
                          value={supplier.supplier_id}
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
                                {item.name} -{" "}
                                <span className="text-black font-bold">
                                  ({item.currency})
                                </span>
                              </Option>
                            ))}
                        </Select>
                      </div>

                      <div className="w-1/2">
                        <label className="font-medium">
                          Quotation Unit Price{" "}
                          <span className="text-[red]">*</span>
                        </label>
                        <Input
                          type="number"
                          name="unit_price"
                          value={supplier.unit_price}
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
                        <label className="font-medium">
                          Lead Time (In days){" "}
                          <span className="text-[red]">*</span>
                        </label>
                        <Input
                          type="number"
                          name="lead_time"
                          value={supplier.lead_time}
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
                        <label className="font-medium">
                          Reason for Awarding
                          <span className="text-[red]">*</span>
                        </label>
                        <TextArea
                          id="comments"
                          name="comments"
                          value={supplier.comments}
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
                    <section className="hidden">
                      {/* File Upload */}
                      <div className="w-1/2">
                        <label htmlFor={`file-${index}`}>
                          Supporting Document (pdf/image){" "}
                          <span className="text-[red]">*</span>
                        </label>
                        <input
                          type="file"
                          id={`file-${index}`}
                          multiple
                          onChange={(event) => {
                            const files = Array.from(event.currentTarget.files);
                            handleSuppliersChange(index, files, "files");
                          }}
                          accept=".pdf, .jpg, .jpeg, .png"
                          className="border hover:border-blue-400 ring-1 transition-all duration-300 w-full rounded-md"
                        />
                      </div>
                    </section>
                  </div>
                </div>
                <div className="w-[25%]">
                  <h1 className="text-center font-bold text-black">Details</h1>
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Item Name:
                      </span>{" "}
                      <span className="">{supplier?.item?.description}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Item Code:
                      </span>{" "}
                      <span className="">{supplier?.item?.code}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Part Number:
                      </span>{" "}
                      <span className="">{supplier?.item?.pat_number}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">UOM:</span>{" "}
                      <span className="">
                        {supplier?.item?.unit_of_measure}
                      </span>
                    </p>
                    <p className="text-sm hidden">
                      <span className="font-semibold text-black">
                        Average Unit Price($):
                      </span>{" "}
                      <span className="">{supplier?.item?.average_price}</span>
                    </p>
                  </div>
                </div>
              </section>
            ))}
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

            <div className="w-full text-center mt-5 flex justify-center items-center text-[14px]">
              <button
                type="submit"
                className="bg-blue-500 text-white px-4 py-2 rounded"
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

export default AttachRFQ;
