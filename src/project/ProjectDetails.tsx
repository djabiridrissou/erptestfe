import { FaUserAlt } from "react-icons/fa";
import { IoPulseOutline } from "react-icons/io5";
import { FaRegCalendarDays } from "react-icons/fa6";
import { useParams } from "react-router-dom";
import { useFetchProjectByIdQuery } from "../redux/features/finance/projects";
import { formatDate2, formatNumber } from "../utils/helperFunction";
import { useEffect, useRef, useState } from "react";
import { MdOutlineSkipNext, MdOutlineSkipPrevious } from "react-icons/md";
import Approval from "./Approvals";
import FinalBudget from "./FinalBudget";
import { RootState } from "../redux/store";
import { useSelector } from "react-redux";
import Documents from "./Documents";
import MDApprovals from "./MDApprovals";
import ProjectsReport from "./ProjectsReport";
import BreakdownInput from "./BreakdownInput";
import ForecastAndActual from "./Forecasts/ForecastAndActual";
import ForecastAndTransfer from "./Forecasts/ForecastAndTransfer";
import Procuments from "./p2p/Procuments";
import { PageTitle } from "../utils/PageTitle";
import Dashboard from "./Dashboard";

const ProjectDetails = () => {
  PageTitle("Project Details | Project");

  const { id } = useParams();

  const { privileges } = useSelector((state: RootState) => state.auth);

  const hasInputAccess = privileges?.includes("PROJECT_BREAKDOWN_INPUT");
  const hasBudgetAccess = privileges?.includes("PROJECT_BUDGET");
  const hasSuplAccess = privileges?.includes("PROJECT_SUPPLEMENTARY_BUDGET");
  const hasForecstActualAccess = privileges?.includes(
    "PROJECT_FORECAST_ACTUAL"
  );
  const hasForecastTransferAccess = privileges?.includes(
    "PROJECT_FORECAST_TRANSFER"
  );
  const hasRequistionAccess = privileges?.includes("PROJECT_REQUISITION");
  const hasDocumentAccess = privileges?.includes("PROJECT_DOCUMENT");
  const hasLedgerAccess = privileges?.includes("PROJECT_LEDGER");

  const { data } = useFetchProjectByIdQuery({ id });
  const tabContainerRef = useRef(null);

  const [activeTab, setActiveTab] = useState(
    localStorage.getItem("activeTab") || "Breakdown Input"
  );

  const tabs = [
    // "Actions",
    "Dashboard",
    "Breakdown Input",
    // "Breakdown",
    "Project Budget",
    "Suppl. Budget",
    "Forecast & Actual",
    "Forecast Transfer",
    "Requisitions",
    "Documents",
    "Project Ledger",
  ];

  const scrollTabs = (direction) => {
    if (tabContainerRef.current) {
      const scrollAmount = direction === "next" ? 150 : -150;
      tabContainerRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);

    return () => {
      localStorage.removeItem("activeTab");
    };
  }, [activeTab]);

  return (
    <>
      <div className="w-full bg-[#660013] ">
        <div className="flex gap-10 py-4 px-2 border-b-2 border-gray-600 font-medium text-[#aaa]">
          <div className="flex items-center gap-2 uppercase text-white">
            <FaUserAlt className="text-amber-600" />
            {data?.data?.customer_name}
          </div>
          <div className="flex items-center gap-2 text-white">
            <IoPulseOutline className="text-amber-600" />
            {data?.data?.project_code}
          </div>
          <div className="flex items-center gap-2 text-white">
            <FaRegCalendarDays className="text-amber-600" />{" "}
            {formatDate2(data?.data?.expected_start)} -{" "}
            {formatDate2(data?.data?.expected_closure)}
          </div>
        </div>

        <section className="pt-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollTabs("prev")}
              className="py-2 px-4 bg-[#B00020] rounded text-white font-extrabold"
            >
              <MdOutlineSkipPrevious />
            </button>
            <div
              ref={tabContainerRef}
              className="flex gap-4 overflow-x-auto scrollbar-thin scrollbar-thumb-amber-500 scrollbar-track-gray-200"
            >
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-2 px-4 rounded whitespace-nowrap ${
                    activeTab === tab
                      ? "bg-[#D32F2F] text-white font-bold"
                      : "text-[#f5f5f5] hover:bg-[#7F0014] transition duration-300"
                  }`}
                  hidden={
                    (tab == "Breakdown Input" && !hasInputAccess) ||
                    (tab == "Project Budget" && !hasBudgetAccess) ||
                    (tab == "Suppl. Budget" && !hasSuplAccess) ||
                    (tab == "Forecast & Actual" && !hasForecstActualAccess) ||
                    (tab == "Requisitions" && !hasRequistionAccess) ||
                    (tab == "Forecast Transfer" &&
                      !hasForecastTransferAccess) ||
                    (tab == "Documents" && !hasDocumentAccess) ||
                    (tab == "Project Ledger" && !hasLedgerAccess)
                  }
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              onClick={() => scrollTabs("next")}
              className="py-2 px-4 bg-[#B00020] rounded text-white font-extrabold"
            >
              <MdOutlineSkipNext />
            </button>
          </div>
        </section>
      </div>

      {activeTab === "Dashboard" && <Dashboard />}
      {activeTab === "Breakdown Input" && <BreakdownInput />}
      {activeTab === "Project Budget" && <FinalBudget />}
      {activeTab === "Forecast & Actual" && <ForecastAndActual />}
      {activeTab === "Forecast Transfer" && <ForecastAndTransfer />}

      {activeTab === "Documents" && <Documents />}
      {activeTab === "Reports" && <ProjectsReport />}
      {activeTab === "Requisitions" && <Procuments />}

      {/* {activeTab === "Actions" && user?.type === "CHIEF EXECUTIVE OFFICER" ? (
        <MDApprovals />
      ) : (
        activeTab === "Actions" && <Approval />
      )} */}
    </>
  );
};

export default ProjectDetails;
