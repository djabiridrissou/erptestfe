import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { PageTitle } from "../../utils/PageTitle";
import { useCreatePOMutation } from "../../redux/features/p2p/procurements";
import { useFetchSuppliersQuery } from "../../redux/features/finance/suppliers";
import { formatNumber } from "../../utils/helperFunction";
import { useNaturalAccountSubSubItemsQuery } from "../../redux/features/accounts/chart_of_accounts";
import { AiOutlineFilePdf } from "react-icons/ai";
import axios from "axios";

const schema = Yup.object().shape({
  quantity: Yup.number()
    .min(1, "Quantity issued must be greater than or equal to 1")
    .required("Quantity issued is required."),

  paid_price: Yup.string().required("Unit price is required."),
  paid_total: Yup.string().required("Total Amount is required is required."),
  supplier_id: Yup.string().required("Supplier is required."),
  due_date: Yup.date().required("Expected date is required"),
});

const CreateOrderPO = ({ setOpen, refetch, order }: any) => {
  PageTitle("Create PO");

  const [calculatedPrice, setCalculatedPrice] = useState("");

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

  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_INVENTORY
        }/rfq/documents?id=${id}`,
        { withCredentials: true }
      );

      const documents = response?.data?.data;

      if (documents && documents.length > 0) {
        const popup = window.open(
          "",
          "DocumentsPopup",
          "width=1000,height=800,scrollbars=yes,resizable=yes"
        );

        if (!popup) {
          Swal.fire({
            title: "Popup Blocked",
            text: "Your browser blocked the document popups. Please allow popups for this site.",
            icon: "warning",
            confirmButtonColor: "#727cf5",
            showConfirmButton: true,
          });
          return;
        }

        popup.document.write(
          "<html><head><title>Documents</title></head><body>"
        );
        popup.document.write("<h1>Available Documents</h1>");
        popup.document.write(
          "<div style='display: flex; flex-direction: column;'>"
        );

        documents.forEach((doc, index) => {
          const { base64, mimeType, name } = doc;

          if (base64) {
            try {
              const base64Data = base64.includes(",")
                ? base64.split(",")[1]
                : base64;
              const sanitizedBase64 = base64Data.replace(
                /[^A-Za-z0-9+/=]/g,
                ""
              );
              const paddedBase64 = sanitizedBase64.padEnd(
                Math.ceil(sanitizedBase64.length / 4) * 4,
                "="
              );

              const byteCharacters = atob(paddedBase64);
              const byteNumbers = Array.from(byteCharacters, (char) =>
                char.charCodeAt(0)
              );
              const byteArray = new Uint8Array(byteNumbers);

              const blob = new Blob([byteArray], {
                type: mimeType || "application/pdf",
              });
              const blobUrl = URL.createObjectURL(blob);

              // Create a div element to display each document as an iframe or embed element
              popup.document.write(`
                <div style="margin-bottom: 20px;">
                  <h3>${name || `Document ${index + 1}`}</h3>
                  <embed src="${blobUrl}" type="${
                mimeType || "application/pdf"
              }" width="800" height="600" />
                </div>
              `);

              // Revoke Blob URL after a while to release memory
              setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
            } catch (error) {
              console.error(`Error opening document ${doc.id}:`, error);
              popup.document.write(`
                <div>
                  <p>Error opening document ${doc.id}</p>
                </div>
              `);
            }
          } else {
            popup.document.write(`
              <div>
                <p>Missing content for document ${doc.id || "unknown"}.</p>
              </div>
            `);
          }
        });

        popup.document.write("</div></body></html>");
        popup.document.close();
      } else {
        Swal.fire({
          title: "No Documents",
          text: "No documents are available for this requisition.",
          icon: "info",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Oops...",
        text: error?.response?.data?.error || "Something went wrong!",
        icon: "error",
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
      console.error("Failed to fetch document content:", error);
    }
  };

  const [createPO, { data, isSuccess, isLoading, error }] =
    useCreatePOMutation();

  const chosenSupplier = order?.rfq_id?.suppliers?.find(
    (supplier) => supplier.choosen === true
  );


  const formik = useFormik({
    initialValues: {
      id: order._id || "",
      quantity: order?.items[0]?.quantity || "",
      paid_price: chosenSupplier?.unit_price || "",
      paid_total: calculatedPrice || "",
      projected_price: order?.items[0]?.projected_price || "",
      projected_total: order?.items[0]?.projected_total || "",
      product_id: order.items[0]?.product_id?._id || "",
      due_date: "",
      supplier_id: chosenSupplier?.supplier_id || "",
      extra_expenses: [{ description: "", amount: "" }],
      withholdings: [{ description: "", amount: "" }],
      withholdings_gra: [{ description: "", amount: "" }],
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const payload = {
        id: values.id,
        supplier_id: values.supplier_id,
        items: [
          {
            paid_price: values.paid_price,
            paid_total: values.paid_total,
            projected_price: Number(values.projected_price),
            projected_total: Number(values.projected_total),
            product_id: values.product_id,
            quantity: values.quantity,
          },
        ],
        due_date: values.due_date,
        extra_expenses: values.extra_expenses,
        withholdings: values.withholdings,
        taxes: values.withholdings_gra,
        currency: "USD",
      };

      const result = await Swal.fire({
        title: "Confirm Purchase Order?",
        text: "You are about to create a new Purchase Order. This action cannot be undone. Please confirm to proceed.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#0000ee",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, Create PO",
        cancelButtonText: "Cancel",
      });

      if (result.isConfirmed) {
        try {
          await createPO(payload);
        } catch (error) {
          console.error("Error submitting purchase order:", error);
        }
      }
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
          window.location.reload();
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

  useEffect(() => {
    const { quantity, paid_price } = formik.values;

    // Calculate the projected price based on the type and quantity
    if (paid_price && quantity) {
      const newPrice = parseFloat(paid_price) * quantity;
      setCalculatedPrice(newPrice.toFixed(2));
    } else {
      setCalculatedPrice("");
    }
  }, [values.quantity, values?.paid_price]);

  // Update `projected_price` dynamically in Formik
  useEffect(() => {
    formik.setFieldValue("paid_total", calculatedPrice);
  }, [calculatedPrice]);

  //handle extra expensaes change
  // const handleExtraExpensesChange = (index, e) => {
  //   const { name, value } = e.target;
  //   formik.setFieldValue(`extra_expenses[${index}].${name}`, value);
  // };
  const handleExtraExpensesChange = (index, value, name) => {
    formik.setFieldValue(`extra_expenses[${index}].${name}`, value);
  };

  const addExtraExpenses = () => {
    formik.setFieldValue("extra_expenses", [
      ...formik.values.extra_expenses,
      { description: "", amount: "" },
    ]);
  };

  const removeExtraExpenses = (index) => {
    const updatedExtras = formik.values.extra_expenses.filter(
      (_, i) => i !== index
    );
    formik.setFieldValue("extra_expenses", updatedExtras);
  };

  //witholdings
  const handleWithholdingsChange = (index, value, name) => {
    formik.setFieldValue(`withholdings[${index}].${name}`, value);
  };

  const addWithholdings = () => {
    formik.setFieldValue("withholdings", [
      ...formik.values.withholdings,
      { description: "", amount: "" },
    ]);
  };

  const removeWithholdings = (index) => {
    const updatedWitholdings = formik.values.extra_expenses.filter(
      (_, i) => i !== index
    );
    formik.setFieldValue("withholdings", updatedWitholdings);
  };

  //witholdings_gra
  const handleWithholdingsGRAChange = (index, value, name) => {
    formik.setFieldValue(`withholdings_gra[${index}].${name}`, value);
  };

  const addWithholdingsGRA = () => {
    formik.setFieldValue("withholdings_gra", [
      ...formik.values.withholdings,
      { description: "", amount: "" },
    ]);
  };

  const removeWithholdingsGRA = (index) => {
    const updatedWitholdings = formik.values.extra_expenses.filter(
      (_, i) => i !== index
    );
    formik.setFieldValue("withholdings_gra", updatedWitholdings);
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
            Create PO
          </h1>

          {order?.items &&
            order?.items?.map((item, i) => (
              <section
                className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
                key={i}
              >
                {/* Left Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black">Item Name:</span>{" "}
                    <span className="">{item?.product_id?.description}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Category:</span>{" "}
                    <span className="">{item?.product_id?.category}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Item Code:</span>{" "}
                    <span className="">{item?.product_id?.code}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Part Number:
                    </span>{" "}
                    <span className="">{item?.product_id?.pat_number}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Unit of Measure:
                    </span>{" "}
                    <span className="">
                      {item?.product_id?.unit_of_measure}
                    </span>
                  </p>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Quantity Requested:
                    </span>{" "}
                    <span className="">{item?.quantity}</span>{" "}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Average Unit Price:
                    </span>{" "}
                    <span className="">
                      ${formatNumber(item?.product_id?.average_price)}
                    </span>{" "}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Quantity In Stock:
                    </span>{" "}
                    <span className="">{item?.product_id?.in_stock}</span>{" "}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Reorder Level:
                    </span>{" "}
                    <span className="">{item?.product_id?.reorder_level}</span>{" "}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Maximum Stock Level:
                    </span>{" "}
                    <span className="">
                      {item?.product_id?.maximum_stock_level}
                    </span>{" "}
                  </p>

                  <p className="text-sm flex gap-2">
                    <span className="font-semibold text-black">
                      Attached RFQ DOC:
                    </span>{" "}
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                        title="View Document"
                        onClick={() => viewDocument(order?.rfq_id?._id)}
                      >
                        <AiOutlineFilePdf size={14} /> Docs
                      </span>
                    </span>
                  </p>
                </div>
              </section>
            ))}

          <br />
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="supplier_id" className={`${styles.label}`}>
                  Supplier/Vendor <span className="text-[red]">*</span>
                </label>
                <Select
                  id="supplier_id"
                  disabled
                  showSearch
                  value={values.supplier_id}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      supplier_id: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select Supplier	"
                  optionFilterProp="children"
                >
                  {suppliersData?.data &&
                    suppliersData?.data.map((item: any, i: number) => (
                      <Option key={i} value={item?._id} label={`${item.name}`}>
                        {item.name}
                      </Option>
                    ))}
                </Select>
                {errors.supplier_id && touched.supplier_id && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.supplier_id as string}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="due_date" className={styles.label}>
                  Due Date <span className="text-[red]">*</span>
                </label>
                <input
                  type="date"
                  id="due_date"
                  className={`${styles.input} !py-0.5 text-[#6c757d] ${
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
            </section>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="quantity" className={`${styles.label}`}>
                  PO Quantity <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="quantity"
                  value={values.quantity}
                  onChange={handleChange}
                  placeholder="Ex. 5"
                  min={1}
                />
                {errors.quantity && touched.quantity && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.quantity as string}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="paid_price" className={`${styles.label}`}>
                  Unit Price ($) <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="paid_price"
                  value={values.paid_price}
                  onChange={handleChange}
                  placeholder="Ex.20.98"
                  disabled
                />
                {errors.paid_price && touched.paid_price && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.paid_price as string}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="paid_total" className={`${styles.label}`}>
                  Total Amount <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="paid_total"
                  value={values.paid_total}
                  onChange={handleChange}
                  disabled
                  placeholder="Ex. 4000"
                  min={1}
                />
                {errors.paid_total && touched.paid_total && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.paid_total as string}
                  </span>
                )}
              </div>
            </section>

            <br />

            <label
              htmlFor="extra_expenses"
              className={`${styles.label} font-bold text-black`}
            >
              Extra Cost (if applicable)
            </label>
            {/* {values.extra_expenses?.map((expense, index) => (
              <section className="flex gap-3" key={index}>
                <div className="flex w-11/12 gap-4">
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Description</label>
                    <Input
                      type="text"
                      name="description"
                      value={expense.description}
                      placeholder="Ex: Freight Cost"
                      onChange={(e) => handleExtraExpensesChange(index, e)}
                    />
                  </div>
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Amount</label>
                    <Input
                      type="number"
                      name="amount"
                      value={expense.amount}
                      placeholder="Ex: 350.34"
                      onChange={(e) => handleExtraExpensesChange(index, e)}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-4">
                  <button
                    type="button"
                    className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={() => removeExtraExpenses(index)}
                  >
                    -
                  </button>{" "}
                  <button
                    type="button"
                    className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={addExtraExpenses}
                  >
                    +
                  </button>
                </div>
              </section>
            ))} */}

            {values.extra_expenses?.map((expense, index) => (
              <section className="flex gap-3" key={index}>
                <div className="flex w-11/12 gap-4">
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Description</label>
                    <Select
                      id={`description-${index}`}
                      showSearch
                      value={expense.description} // Bind the selected value
                      onChange={(value) =>
                        handleExtraExpensesChange(index, value, "description")
                      } // Update the description field
                      className="w-full"
                      placeholder="Select Parent Cost Code"
                      optionFilterProp="children" // Enables filtering based on option text
                    >
                      <Option value="" label="choose">
                        - - - -
                      </Option>
                      {accountSubSubItems?.data &&
                        accountSubSubItems?.data.map((item, i) => (
                          <Option
                            key={i}
                            value={item?.description} // Set the value as item.id
                            label={`${item.description}`}
                          >
                            {item.description}
                          </Option>
                        ))}
                    </Select>
                  </div>

                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Amount</label>
                    <Input
                      type="number"
                      name="amount"
                      value={expense.amount}
                      placeholder="Ex: 350.34"
                      onChange={(e) =>
                        handleExtraExpensesChange(
                          index,
                          e.target.value,
                          "amount"
                        )
                      }
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 mt-4">
                  <button
                    type="button"
                    className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={() => removeExtraExpenses(index)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={addExtraExpenses}
                  >
                    +
                  </button>
                </div>
              </section>
            ))}

            <br />
            <label
              htmlFor="withholdings"
              className={`${styles.label} font-bold text-black`}
            >
              GRA Tax Withholding (if applicable)
            </label>

            {values.withholdings_gra?.map((withholding, index) => (
              <section className="flex gap-3" key={index}>
                <div className="flex w-11/12 gap-4">
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Description</label>
                    <Select
                      id={`description-${index}`}
                      showSearch
                      value={withholding.description} // Bind the selected value
                      onChange={(value) =>
                        handleWithholdingsGRAChange(index, value, "description")
                      } // Update the description field
                      className="w-full"
                      placeholder="Select Parent Cost Code E.g Steel"
                      optionFilterProp="children" // Enables filtering based on option text
                    >
                      <Option value="" label="choose">
                        - - - -
                      </Option>
                      {accountSubSubItems?.data &&
                        accountSubSubItems?.data.map((item, i) => (
                          <Option
                            key={i}
                            value={item?.description} // Set the value as item.id
                            label={`${item.description}`}
                          >
                            {item.description}
                          </Option>
                        ))}
                    </Select>
                  </div>

                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Amount</label>
                    <Input
                      type="number"
                      name="amount"
                      value={withholding.amount}
                      placeholder="Ex: 350.34"
                      onChange={(e) =>
                        handleWithholdingsGRAChange(
                          index,
                          e.target.value,
                          "amount"
                        )
                      }
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 mt-4">
                  <button
                    type="button"
                    className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={() => removeWithholdingsGRA(index)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={addWithholdingsGRA}
                  >
                    +
                  </button>
                </div>
              </section>
            ))}

            <br />
            <label
              htmlFor="withholdings"
              className={`${styles.label} font-bold text-black`}
            >
              Internal Withholding (if applicable)
            </label>

            {values.withholdings?.map((withholding, index) => (
              <section className="flex gap-3" key={index}>
                <div className="flex w-11/12 gap-4">
                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Description</label>
                    <Select
                      id={`description-${index}`}
                      showSearch
                      value={withholding.description} // Bind the selected value
                      onChange={(value) =>
                        handleWithholdingsChange(index, value, "description")
                      } // Update the description field
                      className="w-full"
                      placeholder="Select Parent Cost Code E.g Steel"
                      optionFilterProp="children" // Enables filtering based on option text
                    >
                      <Option value="" label="choose">
                        - - - -
                      </Option>
                      {accountSubSubItems?.data &&
                        accountSubSubItems?.data.map((item, i) => (
                          <Option
                            key={i}
                            value={item?.description} // Set the value as item.id
                            label={`${item.description}`}
                          >
                            {item.description}
                          </Option>
                        ))}
                    </Select>
                  </div>

                  <div className="w-1/2">
                    <label className={`${styles.label}`}>Amount</label>
                    <Input
                      type="number"
                      name="amount"
                      value={withholding.amount}
                      placeholder="Ex: 350.34"
                      onChange={(e) =>
                        handleWithholdingsChange(
                          index,
                          e.target.value,
                          "amount"
                        )
                      }
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 mt-4">
                  <button
                    type="button"
                    className="bg-red-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={() => removeWithholdings(index)}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="bg-green-500 text-white py-1 px-2.5 rounded-sm"
                    onClick={addWithholdings}
                  >
                    +
                  </button>
                </div>
              </section>
            ))}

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

export default CreateOrderPO;
