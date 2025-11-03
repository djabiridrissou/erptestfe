import { useParams } from "react-router-dom";
import { useFetchActivatedPricingScheduleListByProjectIdQuery } from "../redux/features/finance/pricing_estimate_schedule";
import {
  useFetchSummaryBreakdownQuery,
  useFetchSummarySheetQuery,
  useFetchSummaryCCQuery,
} from "../redux/features/finance/reports";
import { exportProjectsData, formatNumber } from "../utils/helperFunction";
import { PiExportBold } from "react-icons/pi";
import React from "react";

const ProjectsReport = () => {
  const { id: project_id } = useParams();

  const { data: activatedPricingScheduleByProject } =
    useFetchActivatedPricingScheduleListByProjectIdQuery({ project_id });

  return (
    <div>
      <SummaryBreakDown
        project_schedule_id={activatedPricingScheduleByProject?.data?._id}
      />

      <SummarySheet
        project_schedule_id={activatedPricingScheduleByProject?.data?._id}
      />

      <SummaryCC
        project_schedule_id={activatedPricingScheduleByProject?.data?._id}
      />
    </div>
  );
};

const SummaryBreakDown = ({ project_schedule_id }: any) => {
  const { data } = useFetchSummaryBreakdownQuery({
    projectScheduleId: project_schedule_id,
  });

  if (!data || !data.success) {
    return <div>Loading or Error fetching data...</div>;
  }

  const { projectDescription, title, items, total, priceScheduleTotals } =
    data.data;

  // Dynamically collect all unique headers from the `amounts` fields
  const allHeaders = Array.from(
    new Set(items.flatMap((item: any) => Object.keys(item.amounts || {})))
  );

  return (
    <div className="px-1 mb-8">
      <div
        style={{ overflowX: "auto", marginTop: "20px" }}
        className="bg-white border px-3 pb-3 rounded-md"
      >
        <div className="py-1">
          <h2 className="font-bold text-lg text-gray-800">
            {projectDescription} Price Break Down
          </h2>
        </div>
        <div className="flex justify-center mb-2">
          <button
            className="flex items-center bg-gray-800 text-white px-4 py-2 rounded-lg shadow hover:bg-gray-700 transition"
            onClick={() =>
              exportProjectsData(
                `project-schedule/summarybreakdown-report?projectScheduleId=${project_schedule_id}`,
                `${projectDescription} PRICE BREAK DOWN`
              )
            }
          >
            <PiExportBold size={15} />
            <span className="ml-2 hidden sm:block font-medium">
              Export Breakdown
            </span>
          </button>
        </div>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            minWidth: "800px",
          }}
        >
          <thead>
            <tr>
              <th className="border border-black text-center  p-2">Code</th>
              <th className="border border-black text-center  p-2">
                Description
              </th>
              <th className="border border-black text-center p-2">$ Total</th>
              {allHeaders.map((header: any) => (
                <th
                  key={header}
                  className="border border-black text-center p-2 text-[red]"
                >
                  $ {header.toUpperCase()}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item: any, index: number) => (
              <tr key={index}>
                <td className="border border-black text-center p-2">
                  {item.code}
                </td>
                <td className="border border-black text-center p-2">
                  {item.description}
                </td>
                <td className="border border-black text-center p-2">
                  {item.total ? formatNumber(item.total) : "-"}
                </td>
                {allHeaders.map((header: any) => (
                  <td
                    key={header}
                    className="border border-black text-center p-2"
                  >
                    {item.amounts[header]
                      ? formatNumber(item.amounts[header])
                      : "-"}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td
                colSpan={2}
                className="border border-black text-center font-bold p-2 text-lg text-black"
              >
                Tender Price Total
              </td>
              <td className="border border-black text-center font-bold p-2 text-lg text-black">
                {total ? formatNumber(total) : "-"}
              </td>
              {allHeaders.map((header: any) => {
                const headerTotal = priceScheduleTotals.find(
                  (t: any) => t.description === header
                );
                return (
                  <td
                    key={header}
                    className="border border-black text-center font-bold p-2 text-base text-black"
                  >
                    {headerTotal ? formatNumber(headerTotal.total) : "-"}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

const SummarySheet = ({ project_schedule_id }: any) => {
  const { data } = useFetchSummarySheetQuery({
    projectScheduleId: project_schedule_id,
  });

  if (!data || !data.success) {
    return <div>Loading or Error fetching data...</div>;
  }

  const {
    headerData: { tenderReference, client, projectName, date },
    estimateData,
    tenderTotal,
  } = data.data;

  return (
    <div className="px-1 mb-8">
      {/* Table Section */}
      <div
        style={{ overflowX: "auto", marginTop: "20px" }}
        className="bg-white border px-3 pb-3 rounded-md"
      >
        <div className="py-1">
          <h2 className="font-bold text-lg text-gray-800">
            {projectName} Summary Sheet
          </h2>
        </div>
        <div className="flex justify-center mb-2">
          <button
            className="flex items-center bg-gray-800 text-white px-4 py-2 rounded-lg shadow hover:bg-gray-700 transition"
            onClick={() =>
              exportProjectsData(
                `project-schedule/summarysheet-report?projectScheduleId=${project_schedule_id}`,
                `${projectName} SUMMARY SHEET`
              )
            }
          >
            <PiExportBold size={15} />
            <span className="ml-2 hidden sm:block font-medium">
              Export Summary Sheet
            </span>
          </button>
        </div>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            minWidth: "800px",
          }}
        >
          <thead>
            <tr>
              <th className="border border-black text-center p-2">CC</th>
              <th className="border border-black text-center p-2">
                DESCRIPTION
              </th>
              <th className="border border-black text-center p-2">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {estimateData.map((section: any, sectionIndex: number) => (
              <React.Fragment key={sectionIndex}>
                {/* Section Header */}
                <tr>
                  <td className="border-l border-l-black p-2"></td>
                  <td className="p-2 font-bold bg-[#f0f0f0]">
                    {section.estimateScheduleDescription}
                  </td>
                  <td className="border-r border-b border-black p-2"></td>
                </tr>
                {/* Section Items */}
                {section.items.map((item: any, itemIndex: number) => (
                  <tr key={itemIndex}>
                    <td className="border border-black text-center p-2">
                      {item.code}
                    </td>
                    <td className="border border-black text-left p-2">
                      {item.description}
                    </td>
                    <td className="border border-black text-right font-bold p-2">
                      {item.amount ? formatNumber(item.amount) : "-"}
                    </td>
                  </tr>
                ))}
                {/* Section Total */}
                <tr>
                  <td className="border-l border-b border-black p-2"></td>
                  <td className="border border-black font-bold p-2 text-right text-black">
                    Subtotal
                  </td>
                  <td className="border border-black font-bold p-2 text-right text-black">
                    {section.totalAmount
                      ? formatNumber(section.totalAmount)
                      : "-"}
                  </td>
                </tr>
              </React.Fragment>
            ))}
            {/* Grand Total */}
            <tr>
              <td
                colSpan={2}
                className="border border-black text-right font-bold p-2 text-lg text-black"
              >
                Tender Price Total
              </td>
              <td className="border border-black text-right font-bold p-2 text-lg text-black">
                {tenderTotal ? formatNumber(tenderTotal) : "-"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

const SummaryCC = ({ project_schedule_id }: any) => {
  // Replace this with your actual query
  const { data } = useFetchSummaryCCQuery({
    projectScheduleId: project_schedule_id,
  });

  if (!data || !data.success) {
    return <div>Loading or Error fetching data...</div>;
  }

  const { data: ccData, message } = data;

  return (
    <div className="px-1 mb-8">
      {/* Table Section */}
      <div
        style={{ overflowX: "auto", marginTop: "20px" }}
        className="bg-white border px-3 pb-3 rounded-md"
      >
        <div className="py-1">
          <h2 className="font-bold text-lg text-gray-800">Used Cost Codes</h2>
        </div>
        {/* Left Column */}
        <div className="flex justify-center mb-2">
          <button
            className="flex items-center bg-gray-800 text-white px-4 py-2 rounded-lg shadow hover:bg-gray-700 transition"
            onClick={() =>
              exportProjectsData(
                `project-schedule/summarycc-report?projectScheduleId=${project_schedule_id}`,
                "CC"
              )
            }
          >
            <PiExportBold size={15} />
            <span className="ml-2 hidden sm:block font-medium">Export CC</span>
          </button>
        </div>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
          }}
          className="w-full border border-[#ccc] text-center"
        >
          <thead>
            <tr>
              <th className="p-2.5 border border-[#000] text-center">CC</th>
              <th className="p-2.5 border border-[#000] text-left">
                DESCRIPTION
              </th>
            </tr>
          </thead>
          <tbody>
            {ccData.map((section: any, sectionIndex: number) => (
              <React.Fragment key={sectionIndex}>
                {/* Section Header */}
                <tr>
                  <td className="border-l p-2.5"></td>
                  <td className="p-2.5 font-bold bg-[#f9f9f9] text-left">
                    {section.estimateScheduleDescription}
                  </td>
                </tr>

                {/* Section Items */}
                {section.items.map((item: any, itemIndex: number) => (
                  <tr key={itemIndex}>
                    <td className="p-2.5 border border-[#ccc] text-center">
                      {item.code}
                    </td>
                    <td className="p-2.5 border border-[#ccc] text-left">
                      {item.description}
                    </td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProjectsReport;
