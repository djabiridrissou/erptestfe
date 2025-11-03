import { useEffect, useState } from "react";
import {
  formatDate,
  formatDate2,
  formatNumber,
} from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { AiOutlineFilePdf } from "react-icons/ai";
import axios from "axios";
import { FaThumbsDown, FaThumbsUp } from "react-icons/fa";
import TextArea from "antd/es/input/TextArea";
import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Descriptions, Input } from "antd";
import { Select } from "antd";
import { useFetchAllBankAccountsAndAssociatedCashbookQuery } from "../../redux/features/finance/banks";
import {
  useApproveExpenseBillMutation,
  usePayExpenseBillMutation,
} from "../../redux/features/finance/expense_payable";

// Function to format the assets
const formatAssets = (assets) => {
  return assets?.map((asset) => ({
    code: asset.asset_code,
    name: asset.asset_name,
  }));
};
const { Option } = Select;

function listEmployees(employees) {
  // Limit for display
  const DISPLAY_LIMIT = 10;

  // Map the names with index
  const namesWithIndex = employees.map(
    (employee, index) =>
      `${employee.firstname} ${employee.lastname} (${employee.staff_id})`
  );

  // Handle cases where the length exceeds the display limit
  if (namesWithIndex.length > DISPLAY_LIMIT) {
    const visibleNames = namesWithIndex.slice(0, DISPLAY_LIMIT).join(", ");
    const remaining = namesWithIndex.length - DISPLAY_LIMIT;
    return `${visibleNames}, and ${remaining} others`;
  }

  // If within the limit, join all names
  return namesWithIndex.join(", ");
}

const ExpenseInvoiceDetails = ({ invoice, setOpen, type, refetch }: any) => {
  console.log("invoice", invoice);
  const [pay, setPay] = useState(false);
  const [inv, setInv] = useState([]);

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const exCurrency = invoice?.currency || ""; // Default to USD if not specified

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
        }/purchase/expense/fetch-documents?id=${id}`,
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

  const viewDocumentInvoice = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
        }/purchase/expense/invoice/documents?id=${id}`,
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

  const [
    verifyInvoice,
    { data: verifiedData, isSuccess: verified, error: verificationError },
  ] = useApproveExpenseBillMutation();

  const handleInvoiceVerification = async (validate, invoice_id) => {
    const result = await Swal.fire({
      title: "Confirm Invoice Verification",
      text: validate
        ? "YYou are about to verify this invoice and approve it for payment. Please note that this action cannot be undone. Ensure all details match the purchase order, goods receipt, and supplier's invoice before proceeding.."
        : "You are about to mark this invoice as discrepant due to mismatched details or errors. Please provide a note explaining the discrepancies. This action cannot be undone. Once marked as discrepant, the invoice will require further review or communication with the supplier to resolve the issues before proceeding.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: validate ? "#28a745" : "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: validate ? "Yes, Approve" : "Comfirm",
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

      await verifyInvoice({ invoice_id, valid: validate, comments: note });
    }
  };

  useEffect(() => {
    if (verified) {
      const message = `${verifiedData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        // timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          setOpen(false);
          refetch();
        }
      });
    }
    if (verificationError) {
      if ("data" in verificationError) {
        const errorData = verificationError as any;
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
  }, [verified, verificationError]);

  const formattedAssets =
    formatAssets(invoice?.req_id?.fuelDetails?.equipments) || [];

  //payments
  const handlePayNow = async (order) => {
    setPay(true);
    setInv(order);
  };

  return (
    <>
      {pay && <PayNow setOpen={setPay} invoice={invoice} refetch={refetch} />}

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
              Expense Invoice Details
            </h1>

            <div className="text-black">
              <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                {/* Left Column */}
                <div className="space-y-4">
                  <p className="text-sm">
                    <span className="font-semibold text-black">NO:</span>{" "}
                    <span className="">{invoice?.invoice_no}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Due Date:</span>{" "}
                    <span className="">{formatDate(invoice.due_date)}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Project Name:
                    </span>{" "}
                    <span className="bg-amber-50">
                      {invoice?.req_id?.project_id?.description}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black bg-amber-50">
                      Project Code:
                    </span>{" "}
                    <span className="bg-amber-50">
                      {invoice?.req_id?.project_id?.project_code}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Payment Method:
                    </span>{" "}
                    <span className="">{invoice?.payment_method || "-"}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Payment Date:
                    </span>{" "}
                    <span className="">
                      {invoice.payment_date && formatDate(invoice.payment_date)}
                    </span>{" "}
                  </p>{" "}
                  <p className="text-sm" title={invoice.notes}>
                    <span className="font-semibold text-black">Notes:</span>{" "}
                    <span className="">{invoice?.notes || "-"}</span>
                  </p>
                  <p className="text-sm" title={invoice.comments}>
                    <span className="font-semibold text-black">Comment:</span>{" "}
                    <span className="">{invoice?.comments || "-"}</span>
                  </p>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <p className="text-sm flex gap-2">
                    <span className="font-semibold text-black">
                      Attached Doc:
                    </span>{" "}
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                        title="View Document"
                        onClick={() => viewDocumentInvoice(invoice?._id)}
                      >
                        <AiOutlineFilePdf size={14} /> Docs
                      </span>
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">Status:</span>{" "}
                    <span className="">{invoice?.status || "-"}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Created By:
                    </span>{" "}
                    <span className="">
                      {(invoice?.created_by &&
                        invoice?.created_by?.firstname +
                          " " +
                          invoice?.created_by?.lastname) ||
                        "-"}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold text-black">
                      Updated By:
                    </span>{" "}
                    <span className="">
                      {(invoice?.updated_by &&
                        invoice?.updated_by?.firstname +
                          " " +
                          invoice?.updated_by?.lastname) ||
                        "-"}
                    </span>
                  </p>

                  <p className="text-sm text-red-600 font-extrabold">
                    <span className="font-semibold text-black">Currency:</span>{" "}
                    <span className="">{exCurrency}</span>
                  </p>

                  <p className="text-sm flex bg-amber-50 justify-between">
                    <span className="font-bold text-black">Sub Total:</span>{" "}
                    <span className="font-extrabold">
                      {formatNumber(invoice?.net_amount || invoice.amount)}
                    </span>{" "}
                  </p>

                  <p className="text-sm flex bg-amber-50 justify-between">
                    <span className="font-bold text-black">Discount:</span>{" "}
                    <span className="font-extrabold">
                      {`(${formatNumber(invoice?.discount || "0")})`}
                    </span>{" "}
                  </p>

                  {invoice?.extra_expenses?.map((expense, i) => (
                    <p
                      className="text-sm bg-amber-50 flex justify-between"
                      key={i}
                    >
                      <span className="font-bold text-black">
                        {expense?.description}:
                      </span>{" "}
                      <span className="font-extrabold">
                        {expense.type === "Withholdings"
                          ? `(${formatNumber(expense?.amount)})`
                          : expense.type === "Tax"
                          ? `(${formatNumber(expense?.amount)})`
                          : formatNumber(expense?.amount)}{" "}
                      </span>
                    </p>
                  ))}

                  <hr className="border-1 border-gray-800 my-4" />
                  <span className="flex text-base justify-between">
                    <span className="font-extrabold">
                      Net Total({exCurrency}):{" "}
                    </span>{" "}
                    <span className="font-bold">
                      {formatNumber(invoice?.gross_amount)}
                    </span>
                  </span>
                  <hr className="border-1 border-gray-800 my-4" />
                </div>
              </section>

              <br />

              {invoice?.req_id?.supplier_id && (
                <section>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">
                    Supplier Information
                  </h3>
                  <Descriptions
                    bordered
                    column={1}
                    size="small"
                    labelStyle={{ fontWeight: 600 }}
                  >
                    <Descriptions.Item label="Name">
                      {invoice?.req_id?.supplier_id?.name}
                    </Descriptions.Item>
                    <Descriptions.Item label="Email">
                      {invoice?.req_id?.supplier_id?.contact_email}
                    </Descriptions.Item>
                    <Descriptions.Item label="Phone">
                      {invoice?.req_id?.supplier_id?.contact_number}
                    </Descriptions.Item>
                    <Descriptions.Item label="Address">
                      {invoice?.req_id?.supplier_id?.address}
                    </Descriptions.Item>
                  </Descriptions>
                </section>
              )}

              <h1 className="font-bold">Line item</h1>
              {invoice?.req_id?.type === "Fuel" &&
                invoice?.req_id?.fuelDetails && (
                  <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                    {/* Left Column */}
                    <div className="space-y-4">
                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Cost Code Item:
                        </span>{" "}
                        <span className="bg-amber-50 font-extrabold">
                          {invoice?.req_id?.fuelDetails?.cc_id?.code +
                            ". " +
                            invoice?.req_id?.fuelDetails?.cc_id?.description}
                        </span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Amount:
                        </span>{" "}
                        <span className="bg-amber-50 font-extrabold">
                          {formatNumber(invoice?.req_id?.fuelDetails?.amount) ||
                            "0.00"}
                        </span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Usage Duration:
                        </span>{" "}
                        <span className="">
                          {invoice?.req_id?.fuelDetails?.expected_hours +
                            " hrs"}
                        </span>
                      </p>
                      <div className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Equipments to be Allocated:
                        </span>{" "}
                        <span className="bg-amber-50">
                          <ul>
                            {invoice?.req_id?.fuelDetails &&
                              formattedAssets.map((asset, index) => (
                                <li key={index}>
                                  <strong>Code:</strong> {asset.code} |{" "}
                                  <strong>Name:</strong> {asset.name}
                                </li>
                              ))}
                          </ul>
                        </span>
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Start Date of Fuel Usage:
                        </span>{" "}
                        <span className="">
                          {formatDate2(invoice?.req_id?.fuelDetails?.from)}
                        </span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          End Date of Fuel Usage:
                        </span>{" "}
                        <span className="">
                          {formatDate2(invoice?.req_id?.fuelDetails?.to)}
                        </span>
                      </p>
                      <p className="text-sm flex gap-2">
                        <span className="font-semibold text-black">
                          Attached DOC:
                        </span>{" "}
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                            title="View Document"
                            onClick={() => viewDocument(invoice?.req_id?._id)}
                          >
                            <AiOutlineFilePdf size={14} /> Docs
                          </span>
                        </span>
                      </p>
                    </div>
                  </section>
                )}

              {invoice?.req_id?.type === "Travel" &&
                invoice?.req_id?.travelDetails && (
                  <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                    {/* Left Column */}
                    <div className="space-y-4">
                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Cost Code Item:
                        </span>{" "}
                        <span className="bg-amber-50 font-extrabold">
                          {invoice?.req_id?.travelDetails?.cc_id?.code +
                            ". " +
                            invoice?.req_id?.travelDetails?.cc_id?.description}
                        </span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Amount:
                        </span>{" "}
                        <span className="bg-amber-50 font-extrabold">
                          {formatNumber(
                            invoice?.req_id?.travelDetails?.amount
                          ) || "0.00"}
                        </span>
                      </p>

                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Justification
                        </span>{" "}
                        <span className="bg-amber">
                          {invoice?.req_id?.travelDetails?.justification}
                        </span>
                      </p>
                      <p className="text-sm flex gap-2">
                        <span className="font-semibold text-black">
                          Attached DOC:
                        </span>{" "}
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                            title="View Document"
                            onClick={() => viewDocument(invoice?.req_id?._id)}
                          >
                            <AiOutlineFilePdf size={14} /> Docs
                          </span>
                        </span>
                      </p>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Traveler(s)
                        </span>{" "}
                        <span className="bg-amber">
                          {listEmployees(
                            invoice?.req_id?.travelDetails?.individuals
                          )}
                        </span>
                      </p>
                    </div>
                  </section>
                )}

              {invoice?.req_id?.type === "Petty Cash" &&
                invoice?.req_id?.pettyCashDetails &&
                invoice?.req_id?.pettyCashDetails?.map((item, i) => (
                  <section
                    className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
                    key={i}
                  >
                    {/* Left Column */}
                    <div className="space-y-4">
                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Cost Code Item:
                        </span>{" "}
                        <span className="bg-amber-50">
                          {item?.cc_id?.code + ". " + item?.cc_id?.description}
                        </span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Justification:
                        </span>{" "}
                        <span className="">{item?.justify_provision}</span>
                      </p>

                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Amount:
                        </span>{" "}
                        <span className="bg-amber-50 font-extrabold">
                          {formatNumber(item?.amount)}
                        </span>
                      </p>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <p className="text-sm flex gap-2">
                        <span className="font-semibold text-black">
                          Attached DOC:
                        </span>{" "}
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                            title="View Document"
                            onClick={() => viewDocument(invoice?._id)}
                          >
                            <AiOutlineFilePdf size={14} /> Docs
                          </span>
                        </span>
                      </p>
                    </div>
                  </section>
                ))}

              {invoice?.req_id?.type === "Job Card" &&
                invoice?.req_id?.jobCardDetails &&
                invoice?.req_id?.jobCardDetails?.map((item, i) => (
                  <section
                    className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
                    key={i}
                  >
                    {/* Left Column */}
                    <div className="space-y-4">
                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Cost Code Item:
                        </span>{" "}
                        <span className="bg-amber-50">
                          {item?.cc_id?.code + ". " + item?.cc_id?.description}
                        </span>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Equipment:
                        </span>{" "}
                        <div>
                          <strong>Code:</strong>{" "}
                          {item?.equipment_id?.asset_code} |{" "}
                          <strong>Name:</strong>{" "}
                          {item?.equipment_id?.asset_name}
                        </div>
                      </p>
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Part(s) to be serviced.:
                        </span>{" "}
                        <span className="">{item?.part_replaced}</span>
                      </p>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <p className="text-sm">
                        <span className="font-semibold text-black">
                          Service Description:
                        </span>{" "}
                        <span className="">{item?.description}</span>
                      </p>

                      <p className="text-sm">
                        <span className="font-semibold text-black bg-amber-50">
                          Amount:
                        </span>{" "}
                        <span className="bg-amber-50">
                          {formatNumber(item?.amount)}
                        </span>
                      </p>
                      <p className="text-sm flex gap-2">
                        <span className="font-semibold text-black">
                          Attached DOC:
                        </span>{" "}
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                            title="View Document"
                            onClick={() => viewDocument(invoice?._id)}
                          >
                            <AiOutlineFilePdf size={14} /> Docs
                          </span>
                        </span>
                      </p>
                    </div>
                  </section>
                ))}

              {invoice?.req_id?.type === "Compensation" &&
                invoice?.req_id?.compensationDetails && (
                  <>
                    <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                      {/* Left Column */}
                      <div className="space-y-4">
                        <p className="text-sm">
                          <span className="font-semibold text-black bg-amber-50">
                            Cost Code Item:
                          </span>{" "}
                          <span className="bg-amber-50 font-extrabold">
                            {invoice?.req_id?.compensationDetails?.cc_id?.code +
                              ". " +
                              invoice?.req_id?.compensationDetails?.cc_id
                                ?.description}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black bg-amber-50">
                            Compensation Type
                          </span>{" "}
                          <span className="bg-amber-50">
                            {invoice?.req_id?.compensationDetails?.type}
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black bg-amber-50">
                            Amount:
                          </span>{" "}
                          <span className="bg-amber-50 font-extrabold">
                            {formatNumber(
                              invoice?.req_id?.compensationDetails?.amount
                            ) || "0.00"}
                          </span>
                        </p>
                      </div>

                      {/* Right Column */}
                      <div className="space-y-4">
                        <p
                          className="text-sm"
                          hidden={
                            !invoice?.req_id?.compensationDetails?.consultant
                              ?.name
                          }
                        >
                          <span className="font-semibold text-black bg-amber-50">
                            Recipient:
                          </span>{" "}
                          <span className="bg-amber-50">
                            {
                              invoice?.req_id?.compensationDetails?.consultant
                                ?.name
                            }
                          </span>
                        </p>
                        <p className="text-sm">
                          <span className="font-semibold text-black">
                            Description
                          </span>{" "}
                          <span className="bg-amber">
                            {invoice?.req_id?.compensationDetails?.description}
                          </span>
                        </p>
                        <p className="text-sm flex gap-2">
                          <span className="font-semibold text-black">
                            Attached DOC:
                          </span>{" "}
                          <span className="flex items-center justify-center gap-4">
                            <span
                              className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                              title="View Document"
                              onClick={() => viewDocument(invoice?.req_id?._id)}
                            >
                              <AiOutlineFilePdf size={14} /> Docs
                            </span>
                          </span>
                        </p>
                      </div>
                    </section>

                    <div
                      className="border border-gray-200 rounded-md"
                      hidden={!invoice?.req_id?.compensationDetails?.employee}
                    >
                      <section className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm">
                        {/* Left Column */}
                        <div className="space-y-4">
                          <p className="text-sm">
                            <span className="font-semibold text-black">
                              Full Name:
                            </span>{" "}
                            <span className="">
                              {invoice?.req_id?.compensationDetails?.employee &&
                                `${invoice?.req_id?.compensationDetails?.employee?.firstname} ${invoice?.req_id?.compensationDetails?.employee?.lastname} ${invoice?.req_id?.compensationDetails?.employee?.other_names}`}
                            </span>
                          </p>
                          <p className="text-sm">
                            <span className="font-semibold text-black">
                              Gender:
                            </span>{" "}
                            <span className="">
                              {
                                invoice?.req_id?.compensationDetails?.employee
                                  ?.gender
                              }
                            </span>
                          </p>

                          <p className="text-sm">
                            <span className="font-semibold text-black">
                              {invoice?.req_id?.compensationDetails?.employee
                                ?.wage_type == "clock_in"
                                ? "Hourly Rate:"
                                : "Salary:"}{" "}
                            </span>{" "}
                            <span className="">
                              {invoice?.req_id?.compensationDetails?.employee
                                ?.wage_type == "clock_in"
                                ? invoice?.req_id?.compensationDetails?.employee
                                    ?.hourly_rate
                                : invoice?.req_id?.compensationDetails?.employee
                                    ?.basic_salary}
                            </span>
                          </p>
                          <p className="text-sm">
                            <span className="font-semibold text-black">
                              Account Number:
                            </span>{" "}
                            <span className="">
                              {
                                invoice?.req_id?.compensationDetails?.employee
                                  ?.bank_account_number
                              }
                            </span>
                          </p>

                          <p className="text-sm">
                            <span className="font-semibold text-black">
                              Postion/Grade:
                            </span>{" "}
                            <span className="">
                              {
                                invoice?.req_id?.compensationDetails?.employee
                                  ?.compensationDetails?.employee?.grade_id
                                  ?.name
                              }
                            </span>
                          </p>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-4">
                          <p className="text-sm">
                            <span className="font-semibold text-black">
                              Date of Birth:
                            </span>{" "}
                            <span className="">
                              {formatDate2(
                                invoice?.req_id?.compensationDetails?.employee
                                  ?.date_of_birth
                              )}
                            </span>
                          </p>
                          <p className="text-sm">
                            <span className="font-semibold text-black">
                              Wage Type:
                            </span>{" "}
                            <span className="">
                              {
                                invoice?.req_id?.compensationDetails?.employee
                                  ?.wage_type
                              }
                            </span>
                          </p>
                          <p className="text-sm">
                            <span className="font-semibold text-black">
                              Bank Account Name:
                            </span>{" "}
                            <span className="">
                              {
                                invoice?.req_id?.compensationDetails?.employee
                                  ?.bank_account_name
                              }
                            </span>
                          </p>
                          <p className="text-sm">
                            <span className="font-semibold text-black">
                              Bank Name:
                            </span>{" "}
                            <span className="">
                              {
                                invoice?.req_id?.compensationDetails?.employee
                                  ?.bank_id?.name
                              }
                            </span>
                          </p>
                          <p className="text-sm">
                            <span className="font-semibold text-black">
                              Branch Name:
                            </span>{" "}
                            <span className="">
                              {
                                invoice?.req_id?.compensationDetails?.employee
                                  ?.bank_branch_id?.name
                              }
                            </span>
                          </p>
                        </div>
                      </section>
                    </div>
                  </>
                )}

              {invoice?.req_id?.type === "Other" &&
                invoice?.req_id?.otherDetails && (
                  <>
                    <div className="overflow-x-auto">
                      <table className="table-auto w-full border-collapse border border-gray-300">
                        <thead className="bg-gray-200 text-black text-xs">
                          <tr>
                            <th className="border border-gray-300 px-4 py-2 text-left">
                              Cost Code
                            </th>
                            <th
                              className={`${styles.wide_tb_th} border border-gray-300 text-left`}
                            >
                              Order Description
                            </th>
                            <th className="border border-gray-300 px-4 py-2 text-right">
                              Qty Invoiced
                            </th>
                            <th className="border border-gray-300 px-4 py-2 text-left">
                              UOM
                            </th>
                            <th className="border border-gray-300 px-4 py-2 text-right">
                              Unit Price ({invoice?.currency})
                            </th>
                            <th className="border border-gray-300 px-4 py-2 text-right">
                              Total Price ({invoice?.currency})
                            </th>
                            <th className="border border-gray-300 px-4 py-2 text-right">
                              Doc
                            </th>
                          </tr>
                        </thead>
                        <tbody className="text-xs">
                          {invoice?.items.length > 0 
                            ? invoice?.items?.map((item, index) => (
                                <tr key={index}>
                                  <td className="border border-gray-300 px-4 py-2 font-bold">
                                    {`(${item?.cc_id?.code}) ${item?.cc_id?.description}`}
                                  </td>
                                  <td className="border border-gray-300 px-4 py-2">
                                    {item?.description}
                                  </td>
                                  <td className="border border-gray-300 px-4 py-2 text-right">
                                    {item?.quantity_invoiced ?? "-"}
                                  </td>
                                  <td className="border border-gray-300 px-4 py-2">
                                    {item?.uom}
                                  </td>
                                  <td className="border border-gray-300 px-4 py-2 text-right">
                                    {formatNumber(item?.unit_price) ?? "-"}
                                  </td>
                                  <td className="border border-gray-300 px-4 py-2 text-right">
                                    {formatNumber(item?.total_amount)}
                                  </td>
                                  <td className="border border-gray-300 px-2 py-2 text-right">
                                    <span className="flex items-center justify-center">
                                      <span
                                        className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                                        title="View Document"
                                        onClick={() =>
                                          viewDocument(invoice?.req_id?._id)
                                        }
                                      >
                                        <AiOutlineFilePdf size={14} /> Docs
                                      </span>
                                    </span>
                                  </td>
                                </tr>
                              ))
                            : invoice?.req_id?.otherDetails?.map(
                                (item, index) => (
                                  <tr key={index}>
                                    <td className="border border-gray-300 px-4 py-2 font-bold">
                                      {`(${item?.cc_id?.code}) ${item?.cc_id?.description}`}
                                    </td>
                                    <td className="border border-gray-300 px-4 py-2">
                                      {item?.description}
                                    </td>
                                    <td className="border border-gray-300 px-4 py-2 text-right">
                                      {item?.quantity ?? "-"}
                                    </td>
                                    <td className="border border-gray-300 px-4 py-2">
                                      {item?.uom}
                                    </td>
                                    <td className="border border-gray-300 px-4 py-2 text-right">
                                      {formatNumber(item?.unit_price) ?? "-"}
                                    </td>
                                    <td className="border border-gray-300 px-4 py-2 text-right">
                                      {formatNumber(item?.amount)}
                                    </td>
                                    <td className="border border-gray-300 px-2 py-2 text-right">
                                      <span className="flex items-center justify-center">
                                        <span
                                          className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                                          title="View Document"
                                          onClick={() =>
                                            viewDocument(invoice?.req_id?._id)
                                          }
                                        >
                                          <AiOutlineFilePdf size={14} /> Docs
                                        </span>
                                      </span>
                                    </td>
                                  </tr>
                                )
                              )}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}

              {type == "Verification" && (
                <div className="flex justify-center mt-10">
                  <span className="flex items-center gap-4">
                    <button
                      className="border bg-green-600 border-[#4caf50] text-[#fff] hover:text-[white] flex gap-2 items-center py-1 px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer disabled:!bg-green-100 disabled:pointer-events-none"
                      title="Approve"
                      onClick={() =>
                        handleInvoiceVerification(true, invoice?._id)
                      }
                      disabled={invoice.status !== "Waiting Approval"}
                    >
                      <FaThumbsUp size={14} /> Approve
                    </button>
                    <button
                      className="border bg-red-600 border-red-500 text-[#fff] hover:text-[white] flex gap-2 items-center py-1 px-3 rounded-full hover:bg-red-500 transition-all duration-300 cursor-pointer disabled:!bg-red-100 disabled:pointer-events-none"
                      title="Approve"
                      onClick={() =>
                        handleInvoiceVerification(false, invoice?._id)
                      }
                      disabled={invoice.status !== "Waiting Approval"}
                    >
                      <FaThumbsDown size={14} /> Discrepant
                    </button>
                  </span>
                </div>
              )}

              {type === "Payments" && (
                <div className="flex justify-center mt-10">
                  <button
                    onClick={() => handlePayNow(invoice)}
                    className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-2 rounded focus:outline-none focus:shadow-outline transition duration-300 ease-in-out `}
                  >
                    Pay Now
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const schema = Yup.object().shape({
  payment_date: Yup.date().required("Payment date is required"),
  payment_method: Yup.string().required("Payment method is required."),
  debit_account: Yup.string().optional(),
  doc: Yup.mixed()
    .nullable()
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, .jpeg or .png file",
      (values: any) => {
        if (!values || values.length === 0) return true;

        for (const value of values) {
          if (!value || !value.type) return false;

          if (
            ![
              "application/pdf",
              "image/jpeg",
              "image/png",
              "image/jpg",
            ].includes(value.type)
          ) {
            return false;
          }
        }
        return true;
      }
    ),
});

const PayNow = ({ invoice, setOpen, refetch }) => {
  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const exCurrency = invoice?.currency || "";

  const { data: bankAccountsData } =
    useFetchAllBankAccountsAndAssociatedCashbookQuery({
      page: 1,
      limit: -1,
      searchTerm: "",
      sortField: "createdAt",
      sortOrder: "desc",
    });

  const [makePayment, { data, isSuccess, isLoading, error }] =
    usePayExpenseBillMutation();

  const validateCurrencyMatch = (
    exCurrency: string,
    debitAccountId: string,
    bankAccountsData: any
  ) => {
    const selectedBankAccount = bankAccountsData?.data?.find(
      (account: any) => account._id === debitAccountId
    );

    if (selectedBankAccount && selectedBankAccount.currency !== exCurrency) {
      return `The invoice currency (${exCurrency}) does not match the selected bank account's currency (${selectedBankAccount.currency}). The bank account's cashbook will be credited with the equivalent amount in ${selectedBankAccount.currency}.`;
    }
    return null;
  };

  const formik = useFormik({
    initialValues: {
      payment_method: "",
      payment_date: "",
      debit_account: "",
      reference_number: "",
      doc: [],
      notes: "",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const { payment_method, debit_account } = values;

      // Validate debit account for Bank or Cheque payment methods
      if (
        (payment_method === "Bank" || payment_method === "Cheque") &&
        !debit_account
      ) {
        Swal.fire({
          title: "Validation Error",
          text: "Debit account is required for payment methods Bank or Cheque.",
          icon: "error",
          confirmButtonText: "Ok",
          customClass: {
            popup: "swal-custom-popup",
          },
        });
        return;
      }

      if (
        (payment_method === "Cash" || payment_method === "Dummy") &&
        debit_account
      ) {
        values.debit_account = "";
      }

      const currencyWarning = validateCurrencyMatch(
        exCurrency,
        values.debit_account,
        bankAccountsData
      );

      if (currencyWarning) {
        Swal.fire({
          title: "Currency Mismatch",
          text: currencyWarning,
          icon: "warning",
          confirmButtonColor: "#0000ee",
          showCancelButton: true,
          confirmButtonText: "Proceed Anyway",
          cancelButtonText: "Cancel",
        }).then(async (result) => {
          if (result.isConfirmed) {
            const formData = new FormData();
            values.doc.forEach((file: File) => {
              formData.append("files", file);
            });
            formData.append("payment_method", values.payment_method);
            formData.append("payment_date", values.payment_date);
            formData.append("debit_account", values.debit_account);
            formData.append(
              "reference_number",
              values.reference_number.toString()
            );
            formData.append("notes", values.notes);
            formData.append("invoice_id", invoice._id);

            await makePayment(formData);
          }
        });
      } else {
        const formData = new FormData();
        values.doc.forEach((file: File) => {
          formData.append("files", file);
        });
        formData.append("payment_method", values.payment_method);
        formData.append("payment_date", values.payment_date);
        formData.append("debit_account", values.debit_account);
        formData.append("reference_number", values.reference_number.toString());
        formData.append("notes", values.notes);
        formData.append("invoice_id", invoice._id);

        await makePayment(formData);
      }
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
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
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, setValues, handleChange, handleSubmit } =
    formik;

  const selectedBankAccount = bankAccountsData?.data?.find(
    (account: any) => account._id === values.debit_account
  );

  const currencyMismatchWarning =
    selectedBankAccount && selectedBankAccount.currency !== exCurrency
      ? `The invoice currency (${exCurrency}) does not match the selected bank account's currency (${selectedBankAccount.currency}). The bank account's cashbook will be credited with the equivalent amount in ${selectedBankAccount.currency}.`
      : null;

  return (
    <div
      className="fixed inset-0 z-[1001] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 z-[10001] right-0 h-screen max-sm:w-10/12 w-[50%] flex flex-col justify-between bg-white overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>

          <h1 className="text-center text-xl text-[#000] font-extrabold my-3">
            PAYMENT FORM
          </h1>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="" className={`${styles.label}`}>
                  Expense No.
                </label>
                <Input
                  type="text"
                  value={invoice.invoice_no}
                  onChange={handleChange}
                  placeholder="Ex. IORQ386861"
                  disabled
                />
              </div>

              <div className="w-1/2">
                <label htmlFor="gross_amount" className={`${styles.label}`}>
                  Payment Amount{" "}
                  <span className="font-extrabold text-red-700">
                    ({exCurrency})
                  </span>
                </label>
                <Input
                  type="text"
                  value={formatNumber(invoice.gross_amount)}
                  onChange={handleChange}
                  disabled
                />
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="Priority Level" className={`${styles.label}`}>
                  Payment Method <span className="text-[red]">*</span>
                </label>
                <Select
                  id="payment_method"
                  showSearch
                  value={values.payment_method}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      payment_method: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select Payment Method"
                  optionFilterProp="children"
                  getPopupContainer={(trigger) => trigger.parentElement}
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  <Option value="Bank" label="Bank Transfer">
                    Bank Transfer
                  </Option>
                  <Option value="Cheque" label="Cheque">
                    Cheque
                  </Option>
                  <Option value="Cash" label="Cash">
                    Cash
                  </Option>
                  <Option value="Dummy" label="Dummy Cheque">
                    Dummy Cheque
                  </Option>
                </Select>
                {errors.payment_method && touched.payment_method && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.payment_method}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label htmlFor="payment_date" className={styles.label}>
                  Payment Date <span className="text-[red]">*</span>
                </label>
                <input
                  type="date"
                  id="payment_date"
                  className={`${styles.input} !py-[2px] !mt-0 text-[#6c757d] ${
                    errors.payment_date &&
                    touched.payment_date &&
                    "border-red-500"
                  }`}
                  value={values.payment_date}
                  onChange={handleChange}
                />
                {errors.payment_date && touched.payment_date && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.payment_date}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div
                className="w-1/2"
                hidden={
                  values?.payment_method === "Cash" ||
                  values.payment_method === "Dummy"
                }
              >
                <label htmlFor="type" className={`${styles.label}`}>
                  Debit Account <span className="text-[red]">*</span>
                </label>
                <Select
                  id="parent_cost_item"
                  showSearch
                  value={values.debit_account}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      debit_account: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select Debit Account E.g Access Bank"
                  optionFilterProp="children"
                  getPopupContainer={(trigger) => trigger.parentElement}
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  {bankAccountsData?.data &&
                    bankAccountsData?.data.map((item: any, i: number) => (
                      <Option
                        key={i}
                        value={item?._id}
                        label={`${item?.account_name}`}
                      >
                        {item?.account_name} -{" "}
                        <span className="text-black font-bold">
                          ({item.currency})
                        </span>
                      </Option>
                    ))}
                </Select>
                {errors.debit_account && touched.debit_account && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.debit_account}
                  </span>
                )}
                {currencyMismatchWarning && (
                  <span className="text-yellow-600 pt-2 block fade-in">
                    {currencyMismatchWarning}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="reference_number" className={`${styles.label}`}>
                  Reference Number
                </label>
                <Input
                  type="text"
                  id="reference_number"
                  value={values.reference_number}
                  onChange={handleChange}
                  placeholder="Ex. IORQ386861"
                />
                {errors.reference_number && touched.reference_number && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.reference_number}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="doc" className={`${styles.label}`}>
                  Supporting Document (pdf/image)
                </label>
                <input
                  type="file"
                  id="doc"
                  multiple
                  onChange={(event: any) => {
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
              <div className="w-1/2">
                <label htmlFor="notes" className={`${styles.label}`}>
                  Extra Notes
                </label>
                <TextArea
                  id="notes"
                  value={values.notes}
                  onChange={handleChange}
                  placeholder="Extra notes"
                />
                {errors.notes && touched.notes && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.notes}
                  </span>
                )}
              </div>
            </section>

            <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
              <button
                type="submit"
                className={`${styles.small_btn}`}
                disabled={isLoading}
              >
                {isLoading ? "Please wait" : "Pay"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// const PayNow = ({ invoice, setOpen, refetch }) => {
//   const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
//     if (e.target === e.currentTarget) {
//       setOpen(false);
//     }
//   };

//   const exCurrency = invoice?.currency || "";

//   const { data: bankAccountsData } =
//     useFetchAllBankAccountsAndAssociatedCashbookQuery({
//       page: 1,
//       limit: -1,
//       searchTerm: "",
//       sortField: "createdAt",
//       sortOrder: "desc",
//     });

//   const [makePayment, { data, isSuccess, isLoading, error }] =
//     usePayExpenseBillMutation();

//   const formik = useFormik({
//     initialValues: {
//       payment_method: "",
//       payment_date: "",
//       debit_account: "",
//       reference_number: "",
//       doc: [],
//       notes: "",
//     },
//     validationSchema: schema,
//     onSubmit: async (values) => {
//       // Handle conditional logic
//       const { payment_method, debit_account } = values;

//       if (
//         (payment_method === "Bank" || payment_method === "Cheque") &&
//         !debit_account
//       ) {
//         Swal.fire({
//           title: "Validation Error",
//           text: "Debit account is required for payment methods Bank or Cheque.",
//           icon: "error",
//           confirmButtonText: "Ok",
//           customClass: {
//             popup: "swal-custom-popup",
//           },
//         });
//         return; // Exit submission if validation fails
//       }

//       if (
//         (payment_method === "Cash" || payment_method === "Dummy") &&
//         debit_account
//       ) {
//         values.debit_account = ""; // Clear the debit account
//       }

//       // Prepare formData
//       const formData = new FormData();
//       values.doc.forEach((file: File) => {
//         formData.append("files", file);
//       });

//       formData.append("payment_method", values.payment_method);
//       formData.append("payment_date", values.payment_date);
//       formData.append("debit_account", values.debit_account);
//       formData.append("reference_number", values.reference_number.toString());
//       formData.append("notes", values.notes);
//       formData.append("invoice_id", invoice._id);

//       // Show confirmation
//       Swal.fire({
//         title: "Confirm Invoice Payment?",
//         text: "You are about to process payment for this invoice. This action cannot be undone.",
//         icon: "warning",
//         showCancelButton: true,
//         confirmButtonColor: "#0000ee",
//         cancelButtonColor: "#d33",
//         confirmButtonText: "Yes, proceed with payment",
//         cancelButtonText: "Cancel",
//         customClass: {
//           popup: "swal-custom-popup",
//         },
//       }).then(async (result) => {
//         if (result.isConfirmed) {
//           await makePayment(formData);
//         }
//       });
//     },
//   });

//   useEffect(() => {
//     if (isSuccess) {
//       const message = `${data?.message}` || "Completed";
//       Swal.fire({
//         title: message,
//         icon: "success",
//         // timer: 5000,
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       }).then((result) => {
//         if (result.isConfirmed || result.isDismissed) {
//           setOpen(false);
//           refetch();
//           window.location.reload();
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
//       className="fixed inset-0 z-[1001] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
//       onClick={handleClose}
//     >
//       <div className="fixed top-0 z-[10001] right-0 h-screen max-sm:w-10/12 w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
//         <div className="p-4">
//           <div className="flex items-center justify-center fade-in">
//             <img src="/images/jodi-logo.png" alt="" />
//           </div>

//           <h1 className="text-center text-xl text-[#000] font-extrabold my-3">
//             PAYMENT FORM
//           </h1>

//           <form className="space-y-4" onSubmit={handleSubmit}>
//             <section className="flex justify-between gap-6">
//               <div className="w-1/2">
//                 <label htmlFor="" className={`${styles.label}`}>
//                   Expense No.
//                 </label>
//                 <Input
//                   type="text"
//                   value={invoice.invoice_no}
//                   onChange={handleChange}
//                   placeholder="Ex. IORQ386861"
//                   disabled
//                 />
//               </div>

//               <div className="w-1/2">
//                 <label htmlFor="gross_amount" className={`${styles.label}`}>
//                   Payment Amount
//                   <span className="font-extrabold text-red-700">
//                     ({exCurrency})
//                   </span>
//                 </label>
//                 <Input
//                   type="text"
//                   value={formatNumber(invoice.gross_amount)}
//                   onChange={handleChange}
//                   disabled
//                 />
//               </div>
//             </section>

//             <section className="flex justify-between gap-6">
//               <div className="w-1/2">
//                 <label htmlFor="Priority Level" className={`${styles.label}`}>
//                   Payment Method <span className="text-[red]">*</span>
//                 </label>
//                 <Select
//                   id="payment_method"
//                   showSearch
//                   value={values.payment_method}
//                   onChange={(value) => {
//                     setValues((prev) => ({
//                       ...prev,
//                       payment_method: value,
//                     }));
//                   }}
//                   className="w-full"
//                   placeholder="Select Priority Level"
//                   optionFilterProp="children"
//                   getPopupContainer={(trigger) => trigger.parentElement} // Add this
//                 >
//                   <Option value="" label="choose">
//                     - - - -
//                   </Option>
//                   <Option value="Bank" label="Bank Transfer">
//                     Bank Transfer
//                   </Option>
//                   <Option value="Cheque" label="Cheque">
//                     Cheque
//                   </Option>
//                   <Option value="Cash" label="Cash">
//                     Cash
//                   </Option>
//                   <Option value="Dummy" label="Dummy Cheque">
//                     Dummy Cheque
//                   </Option>
//                 </Select>
//                 {errors.payment_method && touched.payment_method && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.payment_method}
//                   </span>
//                 )}
//               </div>

//               <div className="w-1/2">
//                 <label htmlFor="payment_date" className={styles.label}>
//                   Payment Date <span className="text-[red]">*</span>
//                 </label>
//                 <input
//                   type="date"
//                   id="payment_date"
//                   className={`${styles.input} !py-[2px] !mt-0 text-[#6c757d] ${
//                     errors.payment_date &&
//                     touched.payment_date &&
//                     "border-red-500"
//                   }`}
//                   value={values.payment_date}
//                   onChange={handleChange}
//                 />
//                 {errors.payment_date && touched.payment_date && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.payment_date}
//                   </span>
//                 )}
//               </div>
//             </section>

//             <section className="flex justify-between gap-6">
//               <div
//                 className="w-1/2"
//                 hidden={
//                   values?.payment_method == "Cash" ||
//                   values.payment_method == "Dummy"
//                 }
//               >
//                 <label htmlFor="type" className={`${styles.label}`}>
//                   Debit Account <span className="text-[red]">*</span>
//                 </label>
//                 <Select
//                   id="parent_cost_item"
//                   showSearch
//                   value={values.debit_account}
//                   onChange={(value) => {
//                     setValues((prev) => ({
//                       ...prev,
//                       debit_account: value,
//                     }));
//                   }}
//                   className="w-full"
//                   placeholder="Select Debit Account E.g Access Bank	"
//                   optionFilterProp="children"
//                   getPopupContainer={(trigger) => trigger.parentElement} // Add this
//                 >
//                   <Option value="" label="choose">
//                     - - - -
//                   </Option>
//                   {bankAccountsData?.data &&
//                     bankAccountsData?.data.map((item: any, i: number) => (
//                       <Option
//                         key={i}
//                         value={item?._id}
//                         label={`${item?.account_name}`}
//                       >
//                         {item?.account_name} -{" "}
//                         <span className="text-black font-bold">
//                           ({item.currency})
//                         </span>{" "}
//                       </Option>
//                     ))}
//                 </Select>
//                 {errors.debit_account && touched.debit_account && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.debit_account}
//                   </span>
//                 )}
//               </div>
//               <div className="w-1/2">
//                 <label htmlFor="reference_number" className={`${styles.label}`}>
//                   Reference Number
//                 </label>
//                 <Input
//                   type="text"
//                   id="reference_number"
//                   value={values.reference_number}
//                   onChange={handleChange}
//                   placeholder="Ex. IORQ386861"
//                 />
//                 {errors.reference_number && touched.reference_number && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.reference_number}
//                   </span>
//                 )}
//               </div>
//             </section>

//             <section className="flex justify-between gap-6">
//               <div className="w-1/2">
//                 <label htmlFor="doc" className={`${styles.label}`}>
//                   Supporting Document (pdf/image)
//                 </label>
//                 <input
//                   type="file"
//                   id="doc"
//                   multiple
//                   onChange={(event: any) => {
//                     const files = Array.from(event.currentTarget.files);
//                     formik.setFieldValue("doc", files);
//                   }}
//                   accept=".pdf, .jpg, .jpeg, .png"
//                   className="border hover:border-blue-400 ring-1 transition-all duration-300 w-full rounded-md"
//                 />
//                 {errors.doc && touched.doc && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.doc as string}
//                   </span>
//                 )}
//               </div>
//               <div className="w-1/2">
//                 <label htmlFor="notes" className={`${styles.label}`}>
//                   Extra Notes
//                 </label>
//                 <TextArea
//                   id="notes"
//                   value={values.notes}
//                   onChange={handleChange}
//                   placeholder="Extra notes"
//                 />
//                 {errors.notes && touched.notes && (
//                   <span className="text-red-500 pt-2 block fade-in">
//                     {errors.notes}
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
//                 {isLoading ? "Please wait" : "Pay"}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

export default ExpenseInvoiceDetails;
