import React, { useState } from "react";
import { capitalizeFirstLetter } from "@/utils/helperFunction";
import ApproverOrderRequisitionList from "./OrderRequisitionList";
import { useFetchStockRequestsQuery } from "@/redux/features/catalog/stock-requests";


// Define tab configuration to avoid repetition in JSX
const TABS = [
  // { id: "", label: "All" },
  // {
  //   id: "pending",
  //   label: "Pending",
  //   activeColor: "border-amber-500 text-amber-600",
  //   badgeColor: "bg-amber-100 text-amber-800",
  // },
  {
    id: "approved",
    label: "Awaiting Issuance",
    activeColor: "border-green-500 text-green-600",
    badgeColor: "bg-green-100 text-green-800",
  },
  // {
  //   id: "denied",
  //   label: "Denied",
  //   activeColor: "border-red-500 text-red-600",
  //   badgeColor: "bg-red-100 text-red-800",
  // },
  {
    id: "issued",
    label: "Issued Requests",
    activeColor: "border-indigo-500 text-indigo-600",
    badgeColor: "bg-indigo-100 text-indigo-800",
  },
];

const OrderRequisitions = () => {
  const [activeTab, setActiveTab] = useState("approved");

  // Single, efficient API call to get the totals for the tab badges
  const { data } = useFetchStockRequestsQuery({
    limit: 1, // We only need the totals, not the full data payload
    page: 1,
  });

  const totals = data?.totals || {};
  // const allCount =
  //   (totals.pending || 0) + (totals.approved || 0) + (totals.denied || 0);

  const getTabCount = (tabId) => {
    // if (tabId === "all") return allCount;
    return totals[tabId] || 0;
  };

  return (
    <div className="px-4">
      <nav className="mb-4">
        <div className="flex border-b">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ease-in-out ${
                activeTab === tab.id
                  ? `${
                      tab.activeColor || "border-gray-800 text-gray-800"
                    } border-b-2 font-semibold`
                  : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {data?.totals && (
                <span
                  className={`ml-2 text-xs font-medium px-2 py-0.5 rounded-full ${
                    tab.badgeColor || "bg-gray-100 text-gray-800"
                  }`}
                >
                  {getTabCount(tab.id)}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Render the single, reusable list component */}
      <ApproverOrderRequisitionList
        key={activeTab}
        status={activeTab === "all" ? "" : capitalizeFirstLetter(activeTab)}
      />
    </div>
  );
};

export default OrderRequisitions;
