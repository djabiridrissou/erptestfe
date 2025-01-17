import { FaUserAlt } from "react-icons/fa";
import { IoPulseOutline } from "react-icons/io5";
import { FaRegCalendarDays } from "react-icons/fa6";
import { useParams } from "react-router-dom";
// import { useFetchProjectByIdQuery } from "../../redux/features/finance/projects";
import { formatDate2 } from "../../utils/helperFunction";
import { useRef, useState } from "react";
import { MdOutlineSkipNext, MdOutlineSkipPrevious } from "react-icons/md";
import DraftBudget from "../../unused_components/projects/DraftBudget";
import EEstimateCosting from "./EEstimateCosting";
import { useFetchProjectByIdQuery } from "../../redux/features/employee-portal-api/projects";
import ETimelineMessages from "./Timelines/ETimelineMessages";
import EAssignmentPlan from "./EAssignmentPlan";

const EProjectDetails = () => {
  const { id } = useParams();

  const { data } = useFetchProjectByIdQuery({ id });
  const tabContainerRef = useRef(null);

  const [activeTab, setActiveTab] = useState("Estimate Costing");

  const tabs = [
    "Timelines",
    // "Budget",
    // "Sup. Budget",
    "Assignment Plan",
    // "Project Contract",
    "Estimate Costing",
    // "Approval",
    // "Detailed Draft Budget",
    // "Summary Budget",
    "Request for Quotes",
    "Project Details",
    "Purchase Order",
    "Requisitions",
    "Stores",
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
        <section className="text-base flex gap-10 py-6 px-2 border-b-2 border-gray-600 font-bold text-[#aaa]">
          <div className="flex items-center gap-2 uppercase">
            <FaUserAlt className="text-amber-600" />
            {data?.data?.customer_name}
          </div>
          <div className="flex items-center gap-2">
            <IoPulseOutline className="text-amber-600 text-lg" />
            {data?.data?.project_code} - {data?.data?.customer_name}
          </div>
          <div className="flex items-center gap-2">
            <FaRegCalendarDays className="text-amber-600 text-lg" />{" "}
            {formatDate2(data?.data?.expected_start)} -{" "}
            {formatDate2(data?.data?.expected_closure)}
          </div>
        </section>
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
      {activeTab === "Estimate Costing" && <EEstimateCosting />}
      {activeTab === "Detailed Draft Budget" && <DraftBudget />}
      {activeTab === "Timelines" && <ETimelineMessages />}
      {activeTab === "Assignment Plan" && <EAssignmentPlan />}
    </>
  );
};

export default EProjectDetails;
