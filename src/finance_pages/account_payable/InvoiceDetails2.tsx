import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import axios from "axios";
import { Button, Descriptions, Input, Select, Alert } from "antd";
import { FaThumbsDown, FaThumbsUp } from "react-icons/fa";
import { AiOutlineFilePdf } from "react-icons/ai";

import { formatDate, formatNumber } from "../../utils/helperFunction";
import { useApproveBillMutation } from "../../redux/features/finance/accounts_payable";
import PayNow from "./PayNow"; // Assuming PayNow component exists in the same directory

// --- Reusable Helper Component for Details ---
const DetailItem = ({ label, value, highlight = false, children }: any) => (
  <p className="text-sm text-gray-700">
    <span className="font-semibold text-gray-900">{label}:</span>{" "}
    {children ? (
      children
    ) : (
      <span className={highlight ? "bg-amber-100 px-1.5 py-0.5 rounded" : ""}>
        {value || "-"}
      </span>
    )}
  </p>
);

// --- Main InvoiceDetails Component ---
const InvoiceDetails2 = ({ invoice, setOpen, type, refetch }) => {
  const [pay, setPay] = useState(false);

  console.log("invoice", invoice);

  const [
    verifyInvoice,
    { data: verifiedData, isSuccess: verified, error: verificationError },
  ] = useApproveBillMutation();

  const handleClose = (e) => {
    if (e.target === e.currentTarget) setOpen(false);
  };

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
        }/payment-invoice/documents?id=${id}`,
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

  const viewTransactionDocuments = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
        }/payment-invoice/all-documents?po_id=${id}`,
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

  const handleInvoiceVerification = async (validate) => {
    const result = await Swal.fire({
      title: "Confirm Invoice Verification",
      text: validate
        ? "You are about to verify and approve this invoice for payment. This action cannot be undone."
        : "You are about to mark this invoice as discrepant. Please provide a note explaining the issues.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: validate ? "#28a745" : "#d33",
      confirmButtonText: validate ? "Yes, Approve" : "Confirm Discrepancy",
      cancelButtonColor: "#6b6a66",
      ...(validate === false && {
        input: "textarea",
        inputPlaceholder: "Enter reason for discrepancy...",
        inputValidator: (value) =>
          !value && "A reason is required to mark an invoice as discrepant.",
      }),
    });

    if (result.isConfirmed) {
      await verifyInvoice({
        invoice_id: invoice._id,
        valid: validate,
        comments: result.value || "",
      });
    }
  };

  useEffect(() => {
    if (verified) {
      Swal.fire({
        title: verifiedData?.message || "Action completed.",
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then(() => {
        setOpen(false);
        refetch();
      });
    }
    if (verificationError) {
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
  }, [verified, verificationError, verifiedData, setOpen, refetch]);

  const ivCurrency = invoice?.po_id?.currency || "---";

  const renderActionFooter = () => {
    if (type === "Verification") {
      if (invoice.status !== "Waiting Approval") {
        return (
          <Alert
            message={`This invoice has already been ${invoice.status}.`}
            type={invoice.status === "Approved" ? "success" : "info"}
            showIcon
          />
        );
      }
      return (
        <div className="flex justify-center items-center gap-4">
          <Button
            type="primary"
            icon={<FaThumbsUp />}
            size="large"
            onClick={() => handleInvoiceVerification(true)}
            className="!bg-green-600 hover:!bg-green-700"
          >
            Approve
          </Button>
          <Button
            type="primary"
            danger
            icon={<FaThumbsDown />}
            size="large"
            onClick={() => handleInvoiceVerification(false)}
          >
            Mark as Discrepant
          </Button>
        </div>
      );
    }

    if (type === "Payments") {
      if (invoice.status === "Paid") {
        return (
          <Alert
            message="This invoice has already been paid."
            type="success"
            showIcon
          />
        );
      }
      //    if (invoice.status !== 'Approved') {
      //       return <Alert message="This invoice must be approved before payment." description={`Current status: ${invoice.status}`} type="warning" showIcon />;
      //    }
      return (
        <Button
          type="primary"
          className="bg-blue-700"
          size="large"
          onClick={() => setPay(true)}
        >
          Pay Now
        </Button>
      );
    }
    return null;
  };

  return (
    <>
      {pay && <PayNow setOpen={setPay} invoice={invoice} refetch={refetch} />}
      <div
        className="fixed inset-0 z-[1000] flex justify-end bg-black bg-opacity-60"
        onClick={handleClose}
      >
        <div className="w-full max-w-4xl h-full bg-white shadow-2xl flex flex-col">
          <header className="flex items-center justify-between p-4 border-b">
            <h2 className="text-xl font-semibold text-gray-800">
              Invoice Details
            </h2>
            <button
              onClick={() => setOpen(false)}
              className="text-gray-500 hover:text-gray-800 text-2xl"
            >
              ×
            </button>
          </header>

          <main className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-6">
            <section>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                General Information
              </h3>
              <Descriptions
                bordered
                column={2}
                size="small"
                labelStyle={{ fontWeight: 600 }}
              >
                <Descriptions.Item label="JPI No.">
                  {invoice?.invoice_no}
                </Descriptions.Item>
                <Descriptions.Item label="Supplier Invoice #">
                  {invoice?.supplier_invoice_no}
                </Descriptions.Item>
                <Descriptions.Item label="Invoice Date">
                  {formatDate(invoice.supplier_invoice_date)}
                </Descriptions.Item>
                <Descriptions.Item label="Payment Due">
                  {formatDate(invoice.due_date)}
                </Descriptions.Item>
                <Descriptions.Item label="PO No.">
                  {invoice?.po_id?.po_no}
                </Descriptions.Item>
                <Descriptions.Item label="GRN No.">
                  {invoice?.pr_id?.gr_no}
                </Descriptions.Item>
                <Descriptions.Item label="Status">
                  <span className="font-semibold">{invoice?.status}</span>
                </Descriptions.Item>
                <Descriptions.Item label="Project">{`${invoice?.po_id?.project_id?.description} (${invoice?.po_id?.project_id?.project_code})`}</Descriptions.Item>
                <Descriptions.Item label="Invoice Docs">
                  <Button
                    icon={<AiOutlineFilePdf />}
                    size="small"
                    onClick={() => viewDocument(invoice._id)}
                  >
                    View Documents
                  </Button>
                </Descriptions.Item>
                <Descriptions.Item label="Transaction Docs">
                  <Button
                    icon={<AiOutlineFilePdf />}
                    size="small"
                    onClick={() => viewTransactionDocuments(invoice.po_id._id)}
                  >
                    View All PO/GRN/Invoice Docs
                  </Button>
                </Descriptions.Item>
                <Descriptions.Item label="Created By">
                  {" "}
                  {invoice?.created_by?.firstname +
                    " " +
                    invoice?.created_by?.lastname || "-"}
                </Descriptions.Item>
                <Descriptions.Item label="Updated By">
                  {" "}
                  {invoice?.updated_by?.firstname +
                    " " +
                    invoice?.updated_by?.lastname || "-"}
                </Descriptions.Item>

                {invoice.status === "Discrepant" && (
                  <>
                    <Descriptions.Item label="Rejection Comment">
                      {invoice.comments}
                    </Descriptions.Item>
                  </>
                )}

                {/* payment details */}
                {invoice.status === "Paid" && (
                  <>
                    <Descriptions.Item label="Payment Date">
                      {formatDate(invoice.payment_date) || ""}
                    </Descriptions.Item>
                    <Descriptions.Item label="Payment Method">
                      {invoice.payment_method}
                    </Descriptions.Item>
                    <Descriptions.Item label="Payment Notes">
                      {invoice.notes}
                    </Descriptions.Item>
                  </>
                )}
              </Descriptions>
            </section>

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
                  {invoice?.supplier_id?.name}
                </Descriptions.Item>
                <Descriptions.Item label="Email">
                  {invoice?.supplier_id?.contact_email}
                </Descriptions.Item>
                <Descriptions.Item label="Phone">
                  {invoice?.supplier_id?.contact_number}
                </Descriptions.Item>
                <Descriptions.Item label="Address">
                  {invoice?.supplier_id?.address}
                </Descriptions.Item>
              </Descriptions>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Financial Summary
              </h3>
              <div className="grid grid-cols-2 gap-4 p-4 bg-white border rounded-lg">
                <div className="space-y-2 text-sm">
                  <DetailItem
                    label="Subtotal"
                    value={`${ivCurrency} ${formatNumber(invoice?.amount)}`}
                  />
                  <DetailItem
                    label="Discount"
                    value={`${ivCurrency} (${
                      formatNumber(invoice?.discount) ?? "0"
                    })`}
                  />
                  {invoice?.extras_details?.map((exp, i) => (
                    <DetailItem
                      key={i}
                      label={exp.description}
                      value={`${ivCurrency} ${formatNumber(exp.amount)}`}
                    />
                  ))}
                </div>
                <div className="text-right border-l pl-4">
                  <p className="text-sm text-gray-600">Net Total</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {ivCurrency} {formatNumber(invoice?.gross_amount)}
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Billed Items
              </h3>
              <div className="border rounded-lg overflow-hidden bg-white">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr className="text-left text-gray-600">
                      <th className="p-2">Description</th>
                      <th className="p-2 text-center">Qty Invoiced</th>
                      <th className="p-2 text-right">Unit Price</th>
                      <th className="p-2 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {/* Use invoice.invoice_items for partial, or pr_id.items for full */}
                    {(invoice.invoice_items?.length > 0
                      ? invoice.invoice_items
                      : invoice.pr_id?.items
                    )?.map((item) => (
                      <tr key={item._id}>
                        <td className="p-2">
                          <p className="flex flex-col">
                            <span className="font-mono">
                              {item.code?.description || item.description}
                            </span>
                            <span className="text-[10px] font-bold !font-mono">
                              <span className="!font-mono">
                                Part No:{" "}
                                {item.code?.pat_number ||
                                  item?.pat_number ||
                                  "N/A"}
                              </span>
                            </span>
                          </p>
                        </td>
                        <td className="p-2 text-center">
                          {item.quantity_invoiced || item.quantity_received}
                        </td>
                        <td className="p-2 text-right">
                          {formatNumber(
                            item.unit_price ||
                              invoice.po_id.items.find(
                                (pi) => pi.code === item.code._id
                              )?.paid_price
                          )}
                        </td>
                        <td className="p-2 text-right font-semibold">
                          {formatNumber(
                            item.total_amount ||
                              item.quantity_received *
                                invoice.po_id.items.find(
                                  (pi) => pi.code === item.code._id
                                )?.paid_price
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </main>

          <footer className="p-4 bg-gray-100 border-t flex justify-center">
            {renderActionFooter()}
          </footer>
        </div>
      </div>
    </>
  );
};

export default InvoiceDetails2;
