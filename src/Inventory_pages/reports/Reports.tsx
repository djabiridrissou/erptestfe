import { useState } from "react";

import { useFetchPurchaseRequestsQuery } from "../../redux/features/catalog/requisitons";

import { useFetchStockDashboardDataQuery } from "../../redux/features/inventory/stock";
import LowStock from "./LowStock";
import ZeroStock from "./ZeroStock";

const Reports = () => {
  const { data: dashboardData } = useFetchStockDashboardDataQuery({});

  const [activeTab, setActiveTab] = useState<string>("Low Stock");

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  const summaryStats = {
    lowStock: dashboardData?.data?.["low-stock"] || 0,
    zeroStock: dashboardData?.data?.["zero-stock"] || 0,
  };

  return (
    <div className="px-4 ">
      <nav className="mb-4">
        <div className="flex border-b">
          <button
            className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ease-in-out ${
              activeTab === "Low Stock"
                ? "border-b-2 border-amber-500 text-amber-600 font-semibold"
                : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
            }`}
            onClick={() => handleTabClick("Low Stock")}
          >
            Low Stock
            {summaryStats && (
              <span className="ml-2 bg-amber-100 text-amber-800 text-xs font-medium px-2 py-0.5 rounded-full">
                {summaryStats.lowStock}
              </span>
            )}
          </button>

          <button
            className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ease-in-out ${
              activeTab === "Zero Stock"
                ? "border-b-2 border-red-500 text-red-600 font-semibold"
                : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
            }`}
            onClick={() => handleTabClick("Zero Stock")}
          >
            Zero Stock
            {summaryStats && (
              <span className="ml-2 bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded-full">
                {summaryStats.zeroStock}
              </span>
            )}
          </button>
        </div>
      </nav>
      {activeTab === "Low Stock" && <LowStock />}
      {activeTab === "Zero Stock" && <ZeroStock />}
    </div>
  );
};

export default Reports;
