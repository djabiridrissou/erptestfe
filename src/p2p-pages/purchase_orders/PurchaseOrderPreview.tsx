import React, { useState } from "react";
import html2pdf from "html2pdf.js";
import Swal from "sweetalert2";
import { FiX, FiSend } from "react-icons/fi";
import { formatDate2, formatNumber } from "../../utils/helperFunction";
import { FiDownload, FiPrinter, FiMail, FiLoader } from "react-icons/fi";

import emailjs from "@emailjs/browser";

const PurchaseOrderPreview = ({ data, company }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [extraNote, setExtraNote] = useState("");

  const poFileName = `PO-${data?.po_no}_${data?.supplier_id?.name}.pdf`;

  console.log("data", data);

  // --- PDF Generation Logic (Modified to output Base64) ---
  const generatePdf = (outputType = "save") => {
    const element = document.getElementById("purchase-order-content");
    const options = {
      margin: [5, 5, 10, 5],
      filename: poFileName,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };
    const generator = html2pdf().set(options).from(element);

    if (outputType === "datauristring") {
      // output a base64 string
      return generator.output("datauristring");
    }
    // Default is 'save' to download
    return generator.save();
  };

  // --- Action Handlers ---
  const handleDownload = async () => {
    setIsDownloading(true);
    await generatePdf("save");
    setIsDownloading(false);
  };

  const handlePrint = () => {
    window.print();
  };

  // --- Email Handling with EmailJS (Frontend-Only) ---
  const handleSendEmail = async ({ to, subject, body }) => {
    if (!to) {
      Swal.fire("Error", "Supplier email is not available.", "error");
      return;
    }

    setIsSendingEmail(true);

    try {
      // 1. Generate the PDF as a Base64 string
      const pdfBase64 = await generatePdf("datauristring");

      // 2. Prepare the parameters for the EmailJS template
      const templateParams = {
        to_email: to,
        to_name: data?.supplier_id?.name,
        from_name: company?.name,
        subject: subject,
        body: body,
        po_pdf: pdfBase64, // This variable name MUST match the one in your EmailJS template attachment
      };

      // 3. Send the email using EmailJS
      await emailjs.send(
        "YOUR_SERVICE_ID", // <-- Replace with your Service ID
        "YOUR_TEMPLATE_ID", // <-- Replace with your Template ID
        templateParams,
        "YOUR_PUBLIC_KEY" // <-- Replace with your Public Key
      );

      setIsEmailModalOpen(false);
      Swal.fire({
        title: "Email Sent!",
        text: `The Purchase Order has been sent to ${to}.`,
        icon: "success",
        timer: 3000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Failed to send email:", error);
      Swal.fire(
        "Email Failed",
        `There was an error sending the email: ${error.text || error}`,
        "error"
      );
    } finally {
      setIsSendingEmail(false);
    }
  };

  const poStatus = data?.status || "Pending";
  const isValid = !["Rejected", "Pending"].includes(poStatus);

  return (
    // The rest of your component remains the same...
    <div className="bg-gray-100 min-h-screen font-sans">
      <ActionToolbar
        onDownload={handleDownload}
        onPrint={handlePrint}
        onEmail={() => setIsEmailModalOpen(true)}
        isLoading={isDownloading}
        isValid={isValid}
      />
      <main className="pt-24 pb-12 flex flex-col items-center">
        <PurchaseOrderContent
          data={data}
          company={company}
          extraNote={extraNote}
          status={poStatus}
        />
        {isValid && (
          <div className="mt-6 w-full max-w-5xl px-4 note-textarea">
            <textarea
              value={extraNote}
              onChange={(e) => setExtraNote(e.target.value)}
              placeholder="Add an internal note or a message for the supplier..."
              className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              rows={3}
            />
          </div>
        )}
      </main>
      {isEmailModalOpen && (
        <EmailPoModal
          data={data}
          company={company}
          onClose={() => setIsEmailModalOpen(false)}
          onSend={handleSendEmail}
          isSending={isSendingEmail}
        />
      )}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .action-toolbar, .note-textarea { display: none !important; }
          #purchase-order-content, #purchase-order-content * { visibility: visible; }
          #purchase-order-content { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 0; border: none; box-shadow: none; }
        }
      `}</style>
    </div>
  );
};

const ActionToolbar = ({
  onDownload,
  onPrint,
  onEmail,
  isLoading,
  isValid,
}) => {
  const buttonClass =
    "flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md shadow-sm transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2";
  const primaryButton =
    "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500";
  const secondaryButton =
    "bg-white p-2 flex items-center text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-indigo-500";

  return (
    <header className="action-toolbar fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="text-lg font-bold text-gray-800">
          Purchase Order Preview
        </div>
        <div className="flex items-center space-x-3">
          <button onClick={onPrint} className={`${secondaryButton}`}>
            <FiPrinter />
            <span>Print</span>
          </button>
          <button
            onClick={onDownload}
            disabled={isLoading}
            className={`${secondaryButton} !bg-green-600 !text-white`}
          >
            {isLoading ? <FiLoader className="animate-spin" /> : <FiDownload />}
            <span>{isLoading ? "Downloading..." : "Download PDF"}</span>
          </button>
          {/* {isValid && (
            <button onClick={onEmail} className={`${primaryButton}`}>
              <FiMail />
              <span>Email to Supplier</span>
            </button>
          )} */}
        </div>
      </div>
    </header>
  );
};

const PurchaseOrderContent = ({ data, company, extraNote, status }) => {
  const supplierCurrency = data?.currency || "GHS";
  const showWatermark = status === "Rejected" || status === "Pending";

  return (
    <div
      id="purchase-order-content"
      className="bg-white p-10 max-w-5xl w-full border border-gray-200 rounded-lg shadow-lg relative"
    >
      {/* Watermark for invalid documents */}
      {showWatermark && (
        <div className="absolute inset-0 flex items-center justify-center z-0">
          <div className="text-9xl font-black text-red-500 opacity-10 transform -rotate-45 select-none">
            {status == "Pending" || status === "Rejected"
              ? "INVALID"
              : status.toUpperCase()}
          </div>
        </div>
      )}

      {/* Document content is in a higher z-index to be on top of the watermark */}
      <div className="relative z-10">
        {/* Header */}
        <header className="flex justify-between items-start pb-8 border-b">
          <div>
            <img
              src="/images/jodi-logo.png"
              alt={`${company?.name} Logo`}
              className="h-12 mb-4"
            />
            <h1 className="text-2xl font-bold text-gray-800">
              {company?.name}
            </h1>
            <p className="text-xs text-gray-500">{company?.address}</p>
            <p className="text-xs text-gray-500">
              Phone: {company?.phone} | Email: {company?.email}
            </p>
          </div>
          <div className="text-right">
            <h2 className="text-3xl font-bold text-gray-800 tracking-tight">
              PURCHASE ORDER
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              <span className="font-semibold">PO #:</span> {data?.po_no}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Date:</span>{" "}
              {formatDate2(data?.createdAt)}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Due Date:</span>{" "}
              {formatDate2(data?.due_date)}
            </p>
          </div>
        </header>

        {/* Supplier Info */}
        <section className="grid grid-cols-2 gap-8 mt-8">
          <div className="text-sm">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              SUPPLIER
            </h3>
            <p className="font-bold text-gray-800">{data?.supplier_id?.name}</p>
            <p className="text-gray-600">{data?.supplier_id?.address}</p>
            <p className="text-gray-600">{data?.supplier_id?.contact_number}</p>
            <p className="text-gray-600">{data?.supplier_id?.contact_email}</p>
          </div>
          <div className="text-sm">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              SHIP TO
            </h3>
            <p className="font-bold text-gray-800">{company?.name}</p>
            <p className="text-gray-600">{data?.deliveryAddress}</p>
          </div>
        </section>

        {/* Items Table - Redesigned for clarity */}
        <section className="mt-8">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="px-4 py-2 text-left font-semibold">
                  Description
                </th>
                <th className="px-4 py-2 text-right font-semibold">Qty</th>
                <th className="px-4 py-2 text-left font-semibold">UOM</th>
                <th className="px-4 py-2 text-right font-semibold">
                  Unit Price
                </th>
                <th className="px-4 py-2 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {data?.items?.map((item, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-800">
                      {item?.code?.description}
                    </p>
                    <p className="text-xs text-gray-500">
                      Code: {item?.code?.code} | Part No:{" "}
                      {item?.code?.pat_number}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-700">
                    {item?.quantity}
                  </td>
                  <td className="px-4 py-3 text-left text-gray-700">
                    {item?.code?.unit_of_measure}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-700">
                    {formatNumber(item?.paid_price)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-800">
                    {formatNumber(item?.paid_total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Totals Section */}
        <section className="flex justify-end mt-6">
          <div className="w-1/3 text-sm">
            <div className="flex justify-between py-1 text-gray-700">
              <span>Subtotal:</span>
              <span>{formatNumber(data?.total_amount)}</span>
            </div>
            {data?.extra_expenses?.map((expense, i) => (
              <div className="flex justify-between py-1 text-gray-700" key={i}>
                <span>{expense?.description}:</span>
                <span
                  className={
                    expense.type === "Withholdings" || expense.type === "Tax"
                      ? "text-red-600"
                      : ""
                  }
                >
                  {expense.type === "Withholdings"
                    ? `(${formatNumber(expense?.amount)})`
                    : formatNumber(expense?.amount)}
                </span>
              </div>
            ))}
            <div className="flex justify-between py-2 mt-2 border-t-2 border-gray-800">
              <span className="font-bold text-base text-gray-900">
                Total ({supplierCurrency}):
              </span>
              <span className="font-bold text-base text-gray-900">
                {formatNumber(data?.gross_amount)}
              </span>
            </div>
          </div>
        </section>

        {/* Notes & Signature */}
        <footer className="mt-12 border-t pt-8 text-xs text-gray-600">
          {extraNote && (
            <div className="mb-8">
              <h4 className="font-bold text-gray-800 mb-1">Notes:</h4>
              <p className="text-gray-700 whitespace-pre-wrap">{extraNote}</p>
            </div>
          )}
          <div className="flex justify-between">
            <div>
              <p className="font-bold text-gray-800">
                Thank you for your business!
              </p>
              <p>Questions? Contact us at {company?.email}</p>
            </div>
            <div className="text-left">
              <p>
                {data?.updatedBy ? (
                  <span className="font-extrabold font-mono italic">
                    {data?.updatedBy?.firstname +
                      " " +
                      data?.updatedBy?.lastname || "-"}
                  </span>
                ) : (
                  <>
                    <br />
                    ..............................................................................
                  </>
                )}
              </p>
              <div className="border-b-2 border-gray-300 "></div>
              <p className="mt-2">Authorized Name & Signature</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

const EmailPoModal = ({ data, company, onClose, onSend, isSending }) => {
  const [emailContent, setEmailContent] = useState({
    to: data?.supplier_id?.contact_email || "",
    subject: `Purchase Order ${data?.po_no} from ${company?.name}`,
    body: `Dear ${data?.supplier_id?.name},\n\nPlease find our Purchase Order (${data?.po_no}) attached to this email.\n\nWe look forward to working with you.\n\nBest regards,\n${company?.name}`,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEmailContent((prev) => ({ ...prev, [name]: value }));
  };

  const handleSendClick = () => {
    onSend(emailContent);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl transform transition-all">
        <header className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-800">
            Email Purchase Order
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100"
          >
            <FiX className="text-gray-600" />
          </button>
        </header>

        <main className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">To:</label>
            <input
              type="email"
              name="to"
              value={emailContent.to}
              onChange={handleChange}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">
              Subject:
            </label>
            <input
              type="text"
              name="subject"
              value={emailContent.subject}
              onChange={handleChange}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Body:</label>
            <textarea
              name="body"
              value={emailContent.body}
              onChange={handleChange}
              rows={8}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md shadow-sm whitespace-pre-wrap"
            ></textarea>
          </div>
        </main>

        <footer className="flex justify-end p-4 bg-gray-50 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm mr-3"
          >
            Cancel
          </button>
          <button
            onClick={handleSendClick}
            disabled={isSending}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 disabled:bg-blue-300"
          >
            {isSending ? <FiLoader className="animate-spin" /> : <FiSend />}
            <span>{isSending ? "Sending..." : "Send Email"}</span>
          </button>
        </footer>
      </div>
    </div>
  );
};

export default PurchaseOrderPreview;
