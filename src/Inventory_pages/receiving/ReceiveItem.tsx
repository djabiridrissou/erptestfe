import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useEffect, useState } from "react";
import { formatDate, formatNumber } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import {
  useFetchPOsWithoutGRQuery,
  useFetchPurchaseOrdersQuery,
} from "../../redux/features/p2p/procurements";
import { useReceiveStockItemMutation } from "../../redux/features/inventory/receive";

const schema = Yup.object().shape({
  // quantity_received: Yup.number()
  //   .min(1, "Quantity received must be greater than or equal to 1")
  //   .required("Quantity received is required."),
  doc: Yup.mixed()
    .required("Waybill is required")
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

const ReceiveItem = ({ setOpen, refetch }: any) => {
  const [selectedPO, setSelectedPO] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: poData } = useFetchPOsWithoutGRQuery({
    page: 1,
    limit: -1,
    searchTerm,
    sortField: "createdAt",
    sortOrder: "desc",
    type: "Inventory",
    scope: "",
    status: "",
  });

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const [receiveItem, { data, isSuccess, isLoading, error }] =
    useReceiveStockItemMutation();

  const formik = useFormik({
    initialValues: {
      po_no: "",
      lineItems: [],
      doc: null,
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const payload = {
        receivedItems: values.lineItems.map((item) => ({
          quantity_received: parseInt(item.quantity_received),
          po_item_id: item.po_item_id,
        })),
        poId: selectedPO?._id,
      };

      const receivedItems = values.lineItems.map((item) => ({
        quantity_received: parseInt(item.quantity_received),
        po_item_id: item.po_item_id,
      }));

      const formData = new FormData();
      values.doc.forEach((file: File) => {
        formData.append("files", file);
      });

      formData.append("poId", selectedPO?._id);

      formData.append("receivedItems", JSON.stringify(receivedItems));

      const result = await Swal.fire({
        title: "Confirm Receipt of Items",
        text: "You are about to receive items into the inventory. This action will update the inventory stock and cannot be undone. Do you wish to proceed?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#28a745",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, Receive Items",
        cancelButtonText: "Cancel",
      });

      if (result.isConfirmed) {
        try {
          console.log("receiveItem", formData);
          await receiveItem(formData);
        } catch (error) {
          console.error("Error receiving items:", error);
        }
      }
    },
  });

  useEffect(() => {
    if (selectedPO) {
      formik.setValues({
        ...formik.values,
        po_no: selectedPO.po_no,
        lineItems: selectedPO.items.map((item) => ({
          po_item_id: item._id,
          quantity_received: "0",
        })),     
       });
    }
  }, [selectedPO]);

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

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen w-[70%] flex flex-col justify-between bg-white overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-extrabold my-3 uppercase">
            Stock Receive Form
          </h1>

          <div>
            <label htmlFor="po_no" className="font-bold">
              Choose a PO for Goods Receipt{" "}
              <span className="text-[red]">*</span>
            </label>
            <Select
              id="po_no"
              showSearch
              value={values.po_no}
              onChange={(value) => {
                const selectedItem = poData?.data.find(
                  (po) => po._id === value
                );
                setSelectedPO(selectedItem || null);
              }}
              className="w-full"
              placeholder="Choose a PO for Goods Receipt"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {poData?.data &&
                poData?.data.map((po: any, i: number) => (
                  <Option
                    key={i}
                    value={po._id}
                    label={`${po.description} - ${po.code}`}
                  >
                    {po.po_no}
                  </Option>
                ))}
            </Select>
          </div>

          <br />

          {/* Items Table */}
          <h1 className="font-bold">Line item(s)</h1>
          <div className="overflow-x-auto">
            <table className="table-auto w-full border-collapse border border-gray-300">
              <thead className="bg-gray-200 text-black text-xs">
                <tr>
                  <th className="border border-gray-300 px-4 py-2 text-left">
                    Code
                  </th>
                  <th className="border border-gray-300 px-4 py-2 text-left">
                    Part No
                  </th>
                  <th className="border border-gray-300 px-4 py-2 text-left">
                    Description
                  </th>
                  <th className="border border-gray-300 px-4 py-2 text-left">
                    Unit
                  </th>
                  <th className="border border-gray-300 px-4 py-2 text-center">
                    Qty Purchased
                  </th>
                  <th className="border border-gray-300">Receiving Qty</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {values.lineItems.map((item, index) => (
                  <tr key={index}>
                    <td className="border border-gray-300 px-4 py-2">
                      {selectedPO?.items[index]?.code?.code}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      {selectedPO?.items[index]?.code?.pat_number}
                    </td>
                    <td
                      className="border border-gray-300 px-4 py-2 truncate-25"
                      title={selectedPO?.items[index]?.code?.description}
                    >
                      {selectedPO?.items[index]?.code?.description}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      {selectedPO?.items[index]?.code?.unit_of_measure}
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      {selectedPO?.items[index]?.quantity}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      <Input
                        type="number"
                        id={`lineItems.${index}.quantity_received`}
                        value={item.quantity_received}
                        onChange={handleChange}
                        placeholder="Ex. 5"
                        className="h-8 w-[200px]"
                        min={0}
                      />
                      {/* {errors.lineItems?.[index]?.quantity_received &&
                        touched.lineItems?.[index]?.quantity_received && (
                          <span className="text-red-500 pt-2 block fade-in">
                            {errors.lineItems[index].quantity_received as string}
                          </span>
                        )} */}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <section className="flex justify-between mt-4">
              <div className="w-1/2">
                <label htmlFor="doc" className={`${styles.label}`}>
                  Waybill (pdf/image){" "}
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
          </div>

          <br />
          <form className="space-y-4" onSubmit={handleSubmit}>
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
      </div>
    </div>
  );
};

export default ReceiveItem;

// const ReceiveItem = ({ setOpen, refetch }: any) => {
//   const [selectedPO, setSelectedPO] = useState(null);
//   const [searchTerm, setSearchTerm] = useState("");

//   const { data: poData } = useFetchPOsWithoutGRQuery({
//     page: 1,
//     limit: 10,
//     searchTerm,
//     sortField: "createdAt",
//     sortOrder: "desc",
//     type: "Inventory",
//     scope: "",
//     status: "",
//   });

//   const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
//     if (e.target === e.currentTarget) {
//       setOpen(false);
//     }
//   };

//   const [receiveItem, { data, isSuccess, isLoading, error }] =
//     useReceiveStockItemMutation();

//   const formik = useFormik({
//     initialValues: {
//       po_no: "",
//       quantity_received: "",
//     },
//     validationSchema: schema,
//     onSubmit: async (values) => {
//       const payload = {
//         receivedItems: [
//           {
//             quantity_received: parseInt(values.quantity_received),
//             po_item_id: selectedPO?.items[0]?._id,
//           },
//         ],
//         poId: selectedPO?._id,
//       };

//       const result = await Swal.fire({
//         title: "Confirm Receipt of Items",
//         text: "You are about to receive items into the inventory. This action will update the inventory stock and cannot be undone. Do you wish to proceed?",
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonColor: "#28a745",
//         cancelButtonColor: "#d33",
//         confirmButtonText: "Yes, Receive Items",
//         cancelButtonText: "Cancel",
//       });

//       if (result.isConfirmed) {
//         try {
//           await receiveItem(payload);
//         } catch (error) {
//           console.error("Error receiving items:", error);
//         }
//       }
//     },
//   });

//   console.log("item", selectedPO);

//   useEffect(() => {
//     if (isSuccess) {
//       const message = `${data?.message}` || "Completed";
//       Swal.fire({
//         title: message,
//         icon: "success",
//         timer: 5000,
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       }).then((result) => {
//         if (result.isConfirmed || result.isDismissed) {
//           setOpen(false);
//           refetch();
//         }
//       });
//     }
//     if (error) {
//       if ("data" in error) {
//         const errorData = error as any;
//         Swal.fire({
//           title: "Oops...",
//           text: errorData?.data?.error || "Something went wrong!",
//           icon: "error",
//           // timer: 5000,
//           confirmButtonColor: "#727cf5",
//           showConfirmButton: true,
//         });
//       }
//     }
//   }, [isSuccess, error]);

//   const { errors, touched, values, setValues, handleChange, handleSubmit } =
//     formik;

//   return (
//     <div
//       className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
//       onClick={handleClose}
//     >
//       <div className="fixed top-0 right-0 h-screen w-[70%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
//         <div className="p-4">
//           <div className="flex items-center justify-center fade-in">
//             <img src="/images/jodi-logo.png" alt="" />
//           </div>
//           <h1 className="text-center text-xl text-[#000] font-extrabold my-3 uppercase">
//             Stock Receive Form
//           </h1>
//           {/* search box */}

//           <div className="">
//             <label htmlFor="po_no" className={`${styles.label}`}>
//               Choose a PO for Goods Receipt{" "}
//               <span className="text-[red]">*</span>
//             </label>
//             <Select
//               id="po_no"
//               showSearch
//               value={values.po_no}
//               onChange={(value) => {
//                 const selectedItem = poData?.data.find(
//                   (po) => po._id === value
//                 );
//                 setValues((prev) => ({
//                   ...prev,
//                   po_no: value,
//                 }));
//                 setSelectedPO(selectedItem || null);
//               }}
//               className="w-full"
//               placeholder="Choose a PO for Goods Receipt"
//               optionFilterProp="children"
//             >
//               <Option value="" label="choose">
//                 - - - -
//               </Option>
//               {poData?.data &&
//                 poData?.data.map((po: any, i: number) => (
//                   <Option
//                     key={i}
//                     value={po?._id}
//                     label={`${po.description} - ${po.code} `}
//                   >
//                     {po.po_no}
//                   </Option>
//                 ))}
//             </Select>
//           </div>

//           <br />

//           <div className="text-black">
//             <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
//               {/* Left Column */}
//               <div className="space-y-4">
//                 <p className="text-sm">
//                   <span className="font-semibold text-black">Date:</span>{" "}
//                   <span className="">{formatDate(new Date())}</span>
//                 </p>
//                 <p className="text-sm">
//                   <span className="font-semibold text-black">PO NO:</span>{" "}
//                   <span className="">{selectedPO?.po_no}</span>
//                 </p>
//               </div>

//               {/* Right Column */}
//               <div className="space-y-4">
//                 <p className="text-sm">
//                   <span className="font-semibold text-black">
//                     Purchased By:
//                   </span>{" "}
//                   <span className="">
//                     {selectedPO?.created_by &&
//                       `${selectedPO?.created_by?.firstname + " "} ${
//                         selectedPO?.created_by?.lastname
//                       }`}
//                   </span>
//                 </p>

//                 <p className="text-sm text-black">
//                   <span className="font-semibold text-black">
//                     Receiving Status:
//                   </span>{" "}
//                   <span className="font-bold">{selectedPO?.status}</span>
//                 </p>
//               </div>
//             </section>
//           </div>

//           <br />
//           <br />
//           {/* Items Table */}
//           <h1 className="font-bold">Line item(s)</h1>
//           <div className="overflow-x-auto">
//             <table className="table-auto w-full border-collapse border border-gray-300">
//               <thead className="bg-gray-200 text-black text-xs">
//                 <tr>
//                   <th className="border border-gray-300 px-4 py-2 text-left">
//                     Code
//                   </th>
//                   <th className="border border-gray-300 px-4 py-2 text-left">
//                     Part No
//                   </th>
//                   <th className="border border-gray-300 px-4 py-2 text-left">
//                     Description
//                   </th>
//                   <th className="border border-gray-300 px-4 py-2 text-left">
//                     Unit
//                   </th>
//                   <th className="border border-gray-300 px-4 py-2 text-right">
//                     Qty
//                   </th>
//                   <th className="border border-gray-300">Qty Received</th>
//                 </tr>
//               </thead>
//               <tbody className="text-xs">
//                 {selectedPO?.items?.map((item, index) => (
//                   <tr key={index}>
//                     <td className="border border-gray-300 px-4 py-2">
//                       {item?.code?.code}
//                     </td>
//                     <td className="border border-gray-300 px-4 py-2">
//                       {item?.code?.pat_number}
//                     </td>
//                     <td
//                       className="border border-gray-300 px-4 py-2 truncate-25"
//                       title={item?.code?.description}
//                     >
//                       {item?.code?.description}
//                     </td>
//                     <td className="border border-gray-300 px-4 py-2">
//                       {item?.code?.unit_of_measure}
//                     </td>
//                     <td className="border border-gray-300 px-4 py-2 text-right">
//                       {item?.quantity}
//                     </td>
//                     <td className="border border-gray-300 px-4 py-2">
//                       <Input
//                         type="number"
//                         id="quantity_received"
//                         value={values.quantity_received}
//                         onChange={handleChange}
//                         placeholder="Ex. 5"
//                         className="h-8 w-[200px]"
//                         min={1}
//                       />
//                       {errors.quantity_received &&
//                         touched.quantity_received && (
//                           <span className="text-red-500 pt-2 block fade-in">
//                             {errors.quantity_received}
//                           </span>
//                         )}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//           <br />
//           <form className="space-y-4" onSubmit={handleSubmit}>
//             <section className="flex justify-between gap-6">
//               <div className="w-1/2">
//                 <label
//                   htmlFor="quantity_received"
//                   className={`${styles.label}`}
//                 >
//                   Quantity Received <span className="text-[red]">*</span>
//                 </label>
//                 <Input
//                   type="number"
//                   id="quantity_received"
//                   value={values.quantity_received}
//                   onChange={handleChange}
//                   placeholder="Ex. 5"
//                   min={1}
//                 />
//                 {errors.quantity_received && touched.quantity_received && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.quantity_received}
//                   </span>
//                 )}
//               </div>
//             </section>

//             <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
//               <button
//                 type="submit"
//                 className={`${styles.small_btn} `}
//                 disabled={isLoading}
//               >
//                 {isLoading ? "Please wait" : "Submit"}
//               </button>
//             </div>
//             <br />
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };
