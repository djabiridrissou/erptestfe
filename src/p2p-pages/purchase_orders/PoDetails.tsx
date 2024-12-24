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

const PoDetails = ({ order, setOpen, refetch }: any) => {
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
          <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
            PO Details
          </h1>

          <div className="text-black">
            <h1 className="font-bold">General Details</h1>
            <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
              {/* Left Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">PO NO:</span>{" "}
                  <span className="">{order?.po_no}</span>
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
                  <span className="font-semibold text-black">Total Cost:</span>{" "}
                  <span className="">${formatNumber(order?.total_amount)}</span>
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Purchased By:
                  </span>{" "}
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
                  <span className="font-semibold text-black">Due Date:</span>{" "}
                  <span className="">{formatDate2(order?.due_date)}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Supplier:
                  </span>{" "}
                  <span className="">{order?.supplier_id?.name || "-"}</span>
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
                      <span className="">{item?.code?.description}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Category:
                      </span>{" "}
                      <span className="">{item?.code?.category}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Item Code:
                      </span>{" "}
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
                      <span className="">
                        ${formatNumber(item?.paid_price)}
                      </span>{" "}
                    </p>

                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Total Amount:
                      </span>{" "}
                      <span className="">
                        ${formatNumber(item?.paid_total)}
                      </span>{" "}
                    </p>

                    {order?.extra_expenses?.map((expense, i) => 
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                        {expense?.description}:
                        </span>{" "}
                        <span className="">
                          ${formatNumber(expense?.amount)}
                        </span>{" "}
                      </p>
                    )}

                    <hr />
                    <span className="block text-base">
                      <span className="font-extrabold">Gross Total: </span>{" "}
                      <span className="font-bold">${formatNumber(order?.total_amount)}</span>
                    </span>
                  </div>
                </section>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoDetails;
