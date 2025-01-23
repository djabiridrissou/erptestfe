import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useEffect, useState } from "react";
import { formatDate, formatNumber } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { useFetchPOsWithoutGRQuery, useFetchPurchaseOrdersQuery } from "../../redux/features/p2p/procurements";
import { useReceiveStockItemMutation } from "../../redux/features/inventory/receive";

const schema = Yup.object().shape({
  quantity_received: Yup.number()
    .min(1, "Quantity received must be greater than or equal to 1")
    .required("Quantity received is required."),
});

const ReceiveItem = ({ setOpen, refetch }: any) => {
  const [selectedPO, setSelectedPO] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: poData } = useFetchPOsWithoutGRQuery({
    page: 1,
    limit: 10,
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
      quantity_received: "",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const payload = {
        receivedItems: [
          {
            quantity_received: parseInt(values.quantity_received),
            po_item_id: selectedPO?.items[0]?._id,
          },
        ],
        poId: selectedPO?._id,
      };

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
          await receiveItem(payload);
        } catch (error) {
          console.error("Error receiving items:", error);
        }
      }
    },
  });

  console.log("item", selectedPO);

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

  console.log("itemmid", selectedPO?.items[0]?._id);

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-extrabold my-3 uppercase">
            Stock Receive Form
          </h1>
          {/* search box */}

          <div className="">
            <label htmlFor="po_no" className={`${styles.label}`}>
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
                setValues((prev) => ({
                  ...prev,
                  po_no: value,
                }));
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
                    value={po?._id}
                    label={`${po.description} - ${po.code} `}
                  >
                    {po.po_no}
                  </Option>
                ))}
            </Select>
          </div>

          <br />

          <div className="text-black">
            <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
              {/* Left Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">Date:</span>{" "}
                  <span className="">{formatDate(new Date())}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">PO NO:</span>{" "}
                  <span className="">{selectedPO?.po_no}</span>
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Purchased By:
                  </span>{" "}
                  <span className="">
                    {selectedPO?.created_by &&
                      selectedPO?.created_by?.firstname +
                        " " +
                        selectedPO?.created_by?.lastname}
                  </span>
                </p>
              </div>
            </section>
          </div>

          {selectedPO?.items &&
            selectedPO?.items?.map((item, i) => (
              <section
                className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
                key={i}
              >
                {/* Left Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black">Item Name:</span>{" "}
                    <span className="">{item?.code?.description}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Category:</span>{" "}
                    <span className="">{item?.code?.category}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Item Code:</span>{" "}
                    <span className="">{item?.code?.code}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Part Number:
                    </span>{" "}
                    <span className="">{item?.code?.pat_number}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Unit of Measure:
                    </span>{" "}
                    <span className="">{item?.code?.unit_of_measure}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Specifications:
                    </span>{" "}
                    <span className="">{item?.code?.specifications}</span>
                  </p>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Quantity Purchased:
                    </span>{" "}
                    <span className="">{item?.quantity}</span>{" "}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Unit Price:
                    </span>{" "}
                    <span className="">${formatNumber(item?.paid_price)}</span>{" "}
                  </p>

                  <p className="text-sm">
                    <span className="font-semibold bg-amber-50 text-black">
                      Sub Amount:
                    </span>{" "}
                    <span className="bg-amber-50">${formatNumber(item?.paid_total)}</span>{" "}
                  </p>

                

                  {/* {selectedPO?.extra_expenses?.map((expense, i) => (
                    <p className="text-sm bg-amber-50" key={i}>
                      <span className="font-bold text-black">
                        {expense?.description}:
                      </span>{" "}
                      <span className="">
                        {expense.type === "Withholdings"
                          ? `($${formatNumber(expense?.amount)})`
                          : "$" + formatNumber(expense?.amount)}
                      </span>{" "}
                    </p>
                  ))} */}
                     {selectedPO?.extra_expenses?.map((expense, i) => (
                      <p className="text-sm bg-amber-50" key={i}>
                        <span className="font-bold text-black">
                          {expense?.description}:
                        </span>{" "}
                        <span className="">
                          {expense.type === "Withholdings"
                            ? `($${formatNumber(expense?.amount)})`
                            : expense.type == "Tax"
                            ? `($${formatNumber(expense?.amount)}) gra`
                            : "$" + formatNumber(expense?.amount)}
                        </span>{" "}
                      </p>
                    ))}

                  <hr />
                  <span className="block text-base">
                    <span className="font-extrabold">Total Cost: </span>{" "}
                    <span className="font-bold">
                      ${selectedPO?.gross_amount}
                    </span>
                  </span>
                </div>
              </section>
            ))}

          <br />
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label
                  htmlFor="quantity_received"
                  className={`${styles.label}`}
                >
                  Quantity Received <span className="text-[red]">*</span>
                </label>
                <Input
                  type="number"
                  id="quantity_received"
                  value={values.quantity_received}
                  onChange={handleChange}
                  placeholder="Ex. 5"
                  min={1}
                />
                {errors.quantity_received && touched.quantity_received && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.quantity_received}
                  </span>
                )}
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
            <br />
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReceiveItem;
