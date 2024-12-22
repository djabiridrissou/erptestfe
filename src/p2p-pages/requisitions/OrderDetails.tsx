import { useEffect, useState } from "react";
import {
  formatDate,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { useValidatePRsMutation } from "../../redux/features/catalog/requisitons";
import { IoMdCheckmark } from "react-icons/io";
import { styles } from "../../styles";
import { TiCancel } from "react-icons/ti";

const OrderDetails = ({ order, setOpen, refetch }: any) => {
  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      // setOrder()
      setOpen(false);
    }
  };

  const [
    makeDecision,
    { data: decisionData, isSuccess: decisionMade, error: decisionError },
  ] = useValidatePRsMutation();

  const handleDecisionMaking = async (validate, order_id) => {
    console.log("order id", order_id);
    const result = await Swal.fire({
      title: "Confirm Your Decision",
      text: validate
        ? "You are about to approve this request. This action cannot be undone."
        : "You are about to deny this request. Please provide a note explaining your decision. This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: validate ? "#28a745" : "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: validate ? "Yes, Approve" : "Yes, Deny",
      cancelButtonText: "Cancel",
      ...(validate === false && {
        input: "textarea",
        inputPlaceholder: "Enter your note here...",
        inputValidator: (value) => {
          if (!value) {
            return "Please provide a note before proceeding.";
          }
        },
      }),
    });

    if (result.isConfirmed) {
      const note = result.value || "";

      await makeDecision({
        valid: validate,
        id: order_id,
        comments: note,
      });
    }
  };

  useEffect(() => {
    if (decisionMade) {
      const message = `${decisionData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
          setOpen();
        }
      });
    }
    if (decisionError) {
      if ("data" in decisionError) {
        const errorData = decisionError as any;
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
  }, [decisionMade, decisionError]);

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
          <h1 className="text-center text-lg text-[#000] font-medium my-3">
            Order Details
          </h1>

          <div className="text-black">
            <h1 className="font-bold">General Details</h1>
            <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
              {/* Left Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">PR NO:</span>{" "}
                  <span className="">{order?.po_req_no}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Date:</span>{" "}
                  <span className="">{formatDate(new Date())}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Status:</span>{" "}
                  <span className="">{order?.status || "-"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Total/Estimated Amount:
                  </span>{" "}
                  <span className="">${order?.total_amount || "-"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Reason:</span>{" "}
                  <span className="">{order?.description || "-"}</span>
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">Requested By:</span>{" "}
                  <span className="">
                    {order?.created_by?.firstname +
                      " " +
                      order?.created_by?.lastname || "-"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Currency:</span>{" "}
                  <span className="">{order?.currency || "-"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Priority Level:
                  </span>{" "}
                  <span className="">{order?.priority || "-"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Due Date:</span>{" "}
                  <span className="">{formatDate2(order?.due_date)}</span>
                </p>
                <p className="text-sm hidden">
                  <span className="font-semibold text-black">
                    Unit of Measure:
                  </span>{" "}
                  <span className="">{order?.unit_of_measure || "-"}</span>
                </p>
              </div>
            </section>

            <br />

            <h1 className="font-bold">Line item</h1>
            {order?.items &&
              order?.items?.map((item, i) => (
                <section
                  className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
                  key={i}
                >
                  {/* Left Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Item Name:
                      </span>{" "}
                      <span className="">{item?.product_id?.description}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Category:
                      </span>{" "}
                      <span className="">{item?.product_id?.category}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Item Code:
                      </span>{" "}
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
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Specifications:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.specifications}
                      </span>
                    </p>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Quantity Ordered:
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
                      <span className="">
                        {item?.product_id?.reorder_level}
                      </span>{" "}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Maximum Stock Level:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.maximum_stock_level}
                      </span>{" "}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Stock Location:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.stock_location}
                      </span>{" "}
                    </p>
                    <hr />
                    <span className="block">
                      <span className="font-extrabold">Estimated Cost: </span>{" "}
                      <span className="">${item?.projected_total}</span>
                    </span>
                  </div>
                </section>
              ))}

            <span className="flex gap-20 justify-center mt-20">
              <button
                className={`${styles.primary_button} !bg-green-700 hover:bg-green-600 disabled:!bg-green-100 disabled:pointer-events-none`}
                onClick={() => handleDecisionMaking(true, order?._id)}
                disabled={order.status !== "Pending"}
              >
                <IoMdCheckmark size={18} />
                {"Approve"}
              </button>
              <button
                className={`${styles.primary_button} !bg-red-700 hover:bg-reed-600 disabled:!bg-red-100 disabled:pointer-events-none`}
                onClick={() => handleDecisionMaking(false, order?._id)}
                disabled={order.status !== "Pending"}
              >
                <TiCancel size={18} />
                {"Deny"}
              </button>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
