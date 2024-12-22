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
import Requisitions from "./Requisitions/Requisitions";
import RFQ from "./RFQ/RFQ";
import Stores from "./Stores/Stores";
import BreakdownInput from "./BreakdownInput";
import ForecastAndActual from "./Forecasts/ForecastAndActual";
import ForecastAndTransfer from "./Forecasts/ForecastAndTransfer";
import Procuments from "./p2p/Procuments";
import { PageTitle } from "../utils/PageTitle";
import Dashboard from "./Dashboard";

const ProjectDetails = () => {
  PageTitle("Project Details | Project");

  const { id } = useParams();
  const { user } = useSelector((state: RootState) => state.auth) as any;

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
    "P2P",
    // "Documents",
    // "Request for Quotes",
    // "Purchase Order",
    // "Requisitions",
    // "Stores",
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
      <div className="w-full bg-gray-800 ">
        <div className="flex gap-10 py-4 px-2 border-b-2 border-gray-600 font-medium text-[#aaa]">
          <div className="flex items-center gap-2 uppercase">
            <FaUserAlt className="text-amber-600" />
            {data?.data?.customer_name}
          </div>
          <div className="flex items-center gap-2">
            <IoPulseOutline className="text-amber-600" />
            {data?.data?.project_code}
          </div>
          <div className="flex items-center gap-2">
            <FaRegCalendarDays className="text-amber-600" />{" "}
            {formatDate2(data?.data?.expected_start)} -{" "}
            {formatDate2(data?.data?.expected_closure)}
          </div>
        </div>

        <section className="pt-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollTabs("prev")}
              className="py-2 px-4 bg-gray-700 rounded"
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
                      ? "bg-gray-700 text-white"
                      : "text-gray-400"
                  }`}
                  hidden={
                    user?.type != "CHIEF EXECUTIVE OFFICER" && tab == "Actions"
                  }
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              onClick={() => scrollTabs("next")}
              className="py-2 px-4 bg-gray-700 rounded"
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
      {activeTab === "P2P" && <Procuments />}

      {activeTab === "Documents" && <Documents />}
      {activeTab === "Reports" && <ProjectsReport />}
      {activeTab === "Requisitions" && <Requisitions />}
      {activeTab === "Request for Quotes" && <RFQ />}
      {activeTab === "Stores" && <Stores />}

      {activeTab === "Actions" && user?.type === "CHIEF EXECUTIVE OFFICER" ? (
        <MDApprovals />
      ) : (
        activeTab === "Actions" && <Approval />
      )}
    </>
  );
};

export default ProjectDetails;
