import  { useState } from "react";
import html2pdf from "html2pdf.js";
import { FiDownload, FiPrinter, FiLoader, FiArrowLeft } from "react-icons/fi";
import { formatDate2 } from "../../utils/helperFunction";
import { company } from "@/utils/generalData";
import { useFetchSuppliersQuery } from "@/redux/features/finance/suppliers";
import { DatePicker, Select } from "antd";
import dayjs from "dayjs";
const { Option } = Select;

const RfqPreview = ({ rfqData, validator }) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const [formValues, setFormValues] = useState<{ supplier: any; dueDate: any }>(
    {
      supplier: null,
      dueDate: null,
    }
  );

  const generatePdf = () => {
    const element = document.getElementById("rfq-content");
    const options = {
      margin: [5, 5, 10, 5],
      filename: `RFQ_${formValues.supplier?.name}_${formatDate2(
        new Date().toString()
      )}`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };
    return html2pdf().set(options).from(element).save();
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    await generatePdf();
    setIsDownloading(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-gray-100 min-h-screen font-sans z-[10001]">
      <ActionToolbar
        onDownload={handleDownload}
        onPrint={handlePrint}
        isLoading={isDownloading}
      />
      <main className="pt-24 pb-12 flex flex-col items-center">
        <RfqContent
          rfqData={rfqData}
          validator={validator}
          formValues={formValues}
          setFormValues={setFormValues}
        />
      </main>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .action-toolbar { display: none !important; }
          #rfq-content, #rfq-content * { visibility: visible; }
          #rfq-content { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 0; border: none; box-shadow: none; }
        }
      `}</style>
    </div>
  );
};

const ActionToolbar = ({ onDownload, onPrint, isLoading }) => {
  const secondaryButton =
    "flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-md shadow-sm transition bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500";

  return (
    <header className="action-toolbar fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 z-50">
      <div className="max-w-7xl mx-auto flex justify-end items-center">
        <div className="flex items-center space-x-3">
          <button onClick={onPrint} className={secondaryButton}>
            <FiPrinter />
            <span>Print</span>
          </button>
          <button
            onClick={onDownload}
            disabled={isLoading}
            className={`${secondaryButton} !bg-green-600 !text-white hover:!bg-green-700`}
          >
            {isLoading ? <FiLoader className="animate-spin" /> : <FiDownload />}
            <span>{isLoading ? "Downloading..." : "Download PDF"}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

const RfqContent = ({ rfqData, validator, formValues, setFormValues }) => {
  const { data: suppliersData } = useFetchSuppliersQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "name",
    sortOrder: "asc",
  });

  const items = rfqData;

  return (
    <section>
      <section className="mb-2 flex justify-center">
        <div className="mt-4 space-x-8 flex w-1/2">
          <Select
            id="supplier_id"
            showSearch
            value={formValues.supplier ? formValues.supplier.name : undefined}
            onChange={(value, option: any) => {
              setFormValues((prev) => ({
                ...prev,
                supplier: option.item,
              }));
            }}
            className="w-full border rounded-md !border-blue-800"
            placeholder="Select Supplier"
            optionFilterProp="children"
          >
            {suppliersData?.data &&
              suppliersData?.data.map((item: any) => (
                <Option key={item._id} value={item._id} item={item}>
                  {item.name}
                </Option>
              ))}
          </Select>

          {/* Due Date Picker */}
          <DatePicker
            className="w-full !border-blue-800"
            placeholder="Select Due Date"
            value={formValues.dueDate ? dayjs(formValues.dueDate) : null}
            onChange={(date) => {
              setFormValues((prev) => ({
                ...prev,
                dueDate: date ? date.toISOString() : null,
              }));
            }}
          />
        </div>
      </section>
      <div
        id="rfq-content"
        className="bg-white p-10 max-w-5xl w-full border border-gray-200 rounded-lg shadow-lg"
      >
        <header className="flex justify-between items-start pb-8 border-b">
          <div>
            {/* Use your actual company logo */}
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
            <h2 className="text-2xl font-bold text-gray-800 tracking-tight">
              REQUEST FOR QUOTATION
            </h2>
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Date:</span>{" "}
              {formatDate2(new Date().toString())}
            </p>
            <p hidden={!formValues?.dueDate}>
              Due Date:{" "}
              {formValues?.dueDate ? formatDate2(formValues?.dueDate) : ""}
            </p>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-8 mt-8">
          <div className="text-sm">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              SUPPLIER
            </h3>
            <p className="font-bold text-gray-800">
              {formValues?.supplier?.name}
            </p>
            <p className="text-gray-600">{formValues?.supplier?.address}</p>
            <p className="text-gray-600">
              {formValues?.supplier?.contact_number}
            </p>
            <p className="text-gray-600">
              {formValues?.supplier?.contact_email}
            </p>
          </div>
          <div className="text-sm">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              PLEASE QUOTE FOR
            </h3>
            <p className="font-bold text-gray-800">{company?.name}</p>
            <p className="text-gray-600">{company?.address}</p>
          </div>
        </section>

        <section className="mt-8">
          <p className="text-sm text-gray-700 mb-4">
            Please provide your best price (per unit) and delivery time for the
            following items:
          </p>
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="px-4 py-2 text-left font-semibold">
                  Description
                </th>
                <th className="px-4 py-2 text-right font-semibold">Qty</th>
                <th className="px-4 py-2 text-left font-semibold">UOM</th>
              </tr>
            </thead>
            <tbody>
              {items?.map((item, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="px-4 py-3 border">
                    <p className="font-semibold text-gray-800">
                      {item.product_id.description}
                    </p>
                    <p className="text-xs font-mono font-bold">
                      Part No: {item.product_id.pat_number}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-700 border">
                    {item.quantity}
                  </td>
                  <td className="px-4 py-3 text-left text-gray-700 border">
                    {item.product_id.unit_of_measure}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <footer className="mt-12 border-t pt-8 text-xs text-gray-600">
          <div className="flex justify-between">
            <div>
              <p className="font-bold text-gray-800">
                We look forward to receiving your quotation.
              </p>
              <p>Questions? Contact us at {company?.email}</p>
            </div>
            <div className="text-left">
              <p>
                {validator ? (
                  <span className="font-extrabold font-mono italic">
                    {validator?.firstname + " " + validator?.lastname || "-"}
                  </span>
                ) : (
                  <>
                    <br />
                    ..............................................................................
                  </>
                )}
              </p>
              <div className="border-b-2 mt-2 border-gray-300 "></div>
              <p className="mt-2">Authorized Name & Signature</p>
            </div>
          </div>
        </footer>
      </div>
    </section>
  );
};

export default RfqPreview;
