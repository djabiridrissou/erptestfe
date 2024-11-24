import { FaUserAlt } from "react-icons/fa";
import { IoPulseOutline } from "react-icons/io5";
import { FaRegCalendarDays } from "react-icons/fa6";
import { useParams } from "react-router-dom";
import { useFetchProjectByIdQuery } from "../redux/features/finance/projects";
import { formatDate2, formatNumber } from "../utils/helperFunction";
import { useRef, useState } from "react";
import { MdOutlineSkipNext, MdOutlineSkipPrevious } from "react-icons/md";
import Approval from "./Approvals";
import FinalBudget from "./FinalBudget";
import { RootState } from "../redux/store";
import { useSelector } from "react-redux";
import Documents from "./Documents";
import PricingSchedule from "./PricingSchedule";
import EstimateSchedule from "./EstimateSchedule";
import MDApprovals from "./MDApprovals";
import ProjectsReport from "./ProjectsReport";
import Requisitions from "./Requisitions/Requisitions";
import RFQ from "./RFQ/RFQ";
import Stores from "./Stores/Stores";

const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const { data } = useFetchProjectByIdQuery({ id });
  const tabContainerRef = useRef(null);

  const [activeTab, setActiveTab] = useState("Pricing Schedule");

  const tabs = [
    "Actions",
    "Pricing Schedule",
    "Estimate Schedule",
    "Budget",
    "Suppl. Budget",
    "Reports",
    "Documents",
    "Request for Quotes",
    "Purchase Order",
    "Requisitions",
    "Stores",
    "Financials",

    // "Project Details",
    // "Timelines",
    // "Project Contract",
    // "Detailed Draft Budget",
    // "Assignment Plan",
    // "Estimate Plan",
    // "Estimate Costing",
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

  return (
    <>
      <div className="w-full bg-gray-800 ">
        <div className="text-base flex gap-10 py-6 px-2 border-b-2 border-gray-600 font-bold text-[#aaa]">
          <div className="flex items-center gap-2 uppercase">
            <FaUserAlt className="text-amber-600" />
            {data?.data?.customer_name}
          </div>
          <div className="flex items-center gap-2">
            <IoPulseOutline className="text-amber-600 text-lg" />
            {data?.data?.project_code}
          </div>
          <div className="flex items-center gap-2">
            <FaRegCalendarDays className="text-amber-600 text-lg" />{" "}
            {formatDate2(data?.data?.expected_start)} -{" "}
            {formatDate2(data?.data?.expected_closure)}
          </div>
        </div>

        <section className="text-base pt-6">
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
                    (user?.type !== "CHIEF EXECUTIVE OFFICER" &&
                      tab == "Detailed Draft Budget") ||
                    (user?.type === "CHIEF EXECUTIVE OFFICER" &&
                      tab == "Estimate Costing") ||
                    (user?.type == "CHIEF EXECUTIVE OFFICER" &&
                      tab == "Estimate Plan") ||
                    (user?.type != "CHIEF EXECUTIVE OFFICER" &&
                      tab == "Actions") ||
                    (user?.type == "CHIEF EXECUTIVE OFFICER" &&
                      tab == "Estimate Schedule")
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

        {/* <section className="text-base flex gap-4 py-6"></section> */}
      </div>

      {activeTab === "Pricing Schedule" && <PricingSchedule />}
      {activeTab === "Estimate Schedule" && <EstimateSchedule />}
      {/* {activeTab === "Detailed Draft Budget" && <DraftBudget />} */}
      {activeTab === "Actions" && user?.type === "CHIEF EXECUTIVE OFFICER" ? (
        <MDApprovals />
      ) : (
        activeTab === "Actions" && <Approval />
      )}
      {activeTab === "Budget" && <FinalBudget />}
      {activeTab === "Documents" && <Documents />}
      {activeTab === "Reports" && <ProjectsReport />}
      {activeTab === "Requisitions" && <Requisitions />}
      {activeTab === "Request for Quotes" && <RFQ />}
      {activeTab === "Stores" && <Stores />}
    </>
  );
};

export default ProjectDetails;
