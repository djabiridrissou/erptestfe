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
import { AiOutlineFilePdf } from "react-icons/ai";
import axios from "axios";
import { FaCheck } from "react-icons/fa";
import { MdOutlineCancel } from "react-icons/md";

const OrderDetails = ({ order, setOpen, refetch }: any) => {
  // console.log("order", order);
  const [approve_line_items, setApproveLineItems] = useState([]);

  // Initialize state with item IDs
  useEffect(() => {
    const initialApprovedItems = order?.items
      .filter((item) => item.approved)
      .map((item) => item._id);
    console.log("initialApprovedItems", initialApprovedItems);
    setApproveLineItems(initialApprovedItems);
  }, [order]);

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      // setOrder()
      setOpen(false);
    }
  };

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_INVENTORY
        }/catalog/purchase/request/documents?id=${id}`,
        { withCredentials: true }
      );

      const documents = response?.data?.data;

      if (documents && documents.length > 0) {
        let delay = 0;

        documents.forEach((doc, index) => {
          const { base64, mimeType } = doc;

          if (base64) {
            try {
              // Check if base64 includes a data URL prefix and remove it if necessary
              let base64Data = base64;
              if (base64.includes(",")) {
                base64Data = base64.split(",")[1];
              }

              // Sanitize base64 string by removing invalid characters
              const sanitizedBase64 = base64Data.replace(
                /[^A-Za-z0-9+/=]/g,
                ""
              );

              // Ensure the base64 string length is a multiple of 4 (for correct padding)
              const paddedBase64 = sanitizedBase64.padEnd(
                Math.ceil(sanitizedBase64.length / 4) * 4,
                "="
              );

              // Convert base64 to binary data
              const byteCharacters = atob(paddedBase64);
              const byteNumbers = new Array(byteCharacters.length);
              for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
              }
              const byteArray = new Uint8Array(byteNumbers);

              // Create a Blob and open the document
              const blob = new Blob([byteArray], {
                type: mimeType || "application/pdf",
              });
              const blobUrl = URL.createObjectURL(blob);

              // Add a small delay between opening documents
              setTimeout(() => {
                window.open(
                  blobUrl,
                  "DocumentPopup" + index,
                  "width=800,height=900,scrollbars=yes,resizable=yes"
                );
                // Cleanup Blob URL
                setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
              }, delay);

              // Increment delay for the next document
              delay += 500; // 500ms delay between popups
            } catch (decodeError) {
              console.error(
                `Failed to process document ${doc.id}:`,
                decodeError
              );
              Swal.fire({
                title: "Invalid Document",
                text: `The document ${doc.id} could not be opened due to encoding issues.`,
                icon: "warning",
                confirmButtonColor: "#727cf5",
                showConfirmButton: true,
              });
            }
          } else {
            console.warn(
              `Document content for ${doc.id || "unknown"} is missing.`
            );
          }
        });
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
        text: error?.response?.data?.error
          ? error?.response?.data?.error
          : "Something went wrong!",
        icon: "error",
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
      console.error("Failed to fetch document content:", error);
    }
  };

  const handleCheckboxChange = (itemId) => {
    setApproveLineItems(
      (prevState) =>
        prevState.includes(itemId)
          ? prevState.filter((id) => id !== itemId) // Remove if unchecked
          : [...prevState, itemId] // Add if checked
    );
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
        approve_line_items,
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
      <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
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
                    Estimated Amount:
                  </span>{" "}
                  <span className="">${formatNumber(order?.total_amount)}</span>
                </p>

                <p className="text-sm">
                  <span className="font-semibold text-black bg-amber-100">
                    Project:
                  </span>{" "}
                  <span className="bg-amber-100">
                    {order?.project_id?.project_code == "JPROJ-001"
                      ? "Global Inventory"
                      : `${order?.project_id?.description} - ${order?.project_id?.project_code}`}
                  </span>
                </p>

                <p className="text-sm" title={order.description}>
                  <span className="font-semibold text-black">Reason:</span>{" "}
                  <span className="">{order?.description || "-"}</span>
                </p>
                <p className="text-sm" title={order.description}>
                  <span className="font-semibold text-black">Comment:</span>{" "}
                  <span className="">{order?.comments || "-"}</span>
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <p className="text-sm">
                  <span className="font-semibold text-black">
                    Requested By:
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
                  <span className="font-semibold text-black">
                    Priority Level:
                  </span>{" "}
                  <span className="">{order?.priority || "-"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-black">Due Date:</span>{" "}
                  <span className="">{formatDate2(order?.due_date)}</span>
                </p>
                <p className="text-sm flex gap-2">
                  <span className="font-semibold text-black">
                    Attached Doc:
                  </span>{" "}
                  <span className="flex items-center justify-center gap-4">
                    <span
                      className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                      title="View Document"
                      onClick={() => viewDocument(order?._id)}
                    >
                      <AiOutlineFilePdf size={14} /> Docs
                    </span>
                  </span>
                </p>
              </div>
            </section>

            <br />

            <h1 className="font-bold">Line item</h1>
            {order?.items &&
              order?.items?.map((item, i) => (
                <section
                  className={`grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm relative ${
                    item.approved
                      ? "border-r-8 !border-r-green-500 mb-2"
                      : item.approved == null
                      ? ""
                      : "border-r-8 !border-r-red-500 mb-2"
                  }`}
                  key={i}
                >
                  {/* Checkbox for approval */}
                  <div className="absolute top-4 right-4 flex items-center space-x-2">
                    <input
                      hidden={order.status === "Denied"}
                      type="checkbox"
                      className="w-5 h-5 accent-green-500 cursor-pointer"
                      checked={approve_line_items.includes(item._id)}
                      onChange={() => handleCheckboxChange(item._id)}
                    />
                    <h1
                      className="text-red-500 text-xs font-bold"
                      hidden={order.status !== "Denied"}
                    >
                      Denied
                    </h1>
                  </div>

                  {/* Left Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Item Name:
                      </span>{" "}
                      <span className="">{item?.product_id?.description}</span>
                    </p>
                    {/* <p className="text-sm">
                      <span className="font-semibold text-black">
                        Category:
                      </span>{" "}
                      <span className="">{item?.product_id?.category}</span>
                    </p> */}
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
                    {/* <p className="text-sm">
                      <span className="font-semibold text-black">
                        Reorder Level:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.reorder_level}
                      </span>{" "}
                    </p> */}
                    {/* <p className="text-sm">
                      <span className="font-semibold text-black">
                        Unit of Measure:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.unit_of_measure}
                      </span>
                    </p> */}
                    {/* <p className="text-sm">
                      <span className="font-semibold text-black">
                        Specifications:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.specifications}
                      </span>
                    </p> */}
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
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
                    {/* <p className="text-sm">
                      <span className="font-semibold text-black">
                        Quantity In Stock:
                      </span>{" "}
                      <span className="">{item?.product_id?.in_stock}</span>{" "}
                    </p>
                */}
                    {/* <p className="text-sm">
                      <span className="font-semibold text-black">
                        Stock Location:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.stock_location}
                      </span>{" "}
                    </p> */}
                    <hr />
                    <span className="block">
                      <span className="font-extrabold">Estimated Cost: </span>{" "}
                      <span className="">
                        ${formatNumber(item?.projected_total)}
                      </span>
                    </span>
                  </div>
                  {/* <div className=" absolute bg-red-500 w-7 h-7 rounded-full top-5 right-8 flex items-center justify-center">
                    <MdOutlineCancel className="text-white" />
                  </div>
                  <div className=" absolute bg-green-500 w-7 h-7 rounded-full top-5 right-1 flex items-center justify-center">
                    <FaCheck className="text-white" />
                  </div> */}
                </section>
              ))}

            <span className="flex gap-20 justify-center mt-20">
              <button
                className={`${styles.primary_button} !bg-green-700 hover:bg-green-600 disabled:!bg-green-100 disabled:pointer-events-none`}
                onClick={() => handleDecisionMaking(true, order?._id)}
                disabled={
                  order.status == "Denied" ||
                  approve_line_items?.length < 1 ||
                  order?.rfq_id
                }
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
