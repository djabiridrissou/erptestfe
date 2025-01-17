import { useState } from "react";
import { FaClipboardList, FaUserTie } from "react-icons/fa";
import { Link } from "react-router-dom";
import { formatDate2, formatNumber } from "../utils/helperFunction";
import { styles } from "../styles";
import { FiPlus } from "react-icons/fi";
import {
  useFetchPRDashboardDataQuery,
  useFetchPODashboardDataQuery,
} from "../redux/features/p2p/procurements";

const P2PDashboard = () => {
  const { data: prData } = useFetchPRDashboardDataQuery({});
  const { data: poData } = useFetchPODashboardDataQuery({});

  console.log("PR dash data", prData);
  console.log("PO dash data", poData);

  const [activeTab, setActiveTab] = useState<string>("orders");

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  return (
    <>
      <div className="text-black px-4">
        {/* Group Header */}
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          Dashboard Overview
        </h1>

        <Dashboard1 />

        <div className="shadow-custom w-full mt-8">
          <h2 className="font-bold p-2">Recent activity</h2>
          <hr />
          <br />

          <nav className=" shadow-sm">
            <div className="flex gap-4">
              <button
                className={`w-[80px] border-b-2 ${
                  activeTab === "orders" ? "border-b-green-700" : ""
                } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
                onClick={() => handleTabClick("orders")}
              >
                Orders
              </button>
              <button
                className={`w-[80px] border-b-2 ${
                  activeTab === "expenses" ? "border-b-green-700" : ""
                } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
                onClick={() => handleTabClick("expenses")}
              >
                Expenses
              </button>
            </div>
          </nav>

          {activeTab == "orders" && <Orders />}
          {activeTab == "expenses" && <Expenses />}
        </div>
      </div>
    </>
  );
};

const Orders = () => {
  return (
    <div>
      {[1, 2, 3, 4].map((item, i) => (
        <div className="p-3 flex gap-40">
          <div className="flex gap-20">
            <span className="bg-green-700 p-2 flex text-xs items-center gap-1 text-white rounded-md">
              <FaClipboardList /> 201 - {item}
            </span>
            <span className="flex flex-col text-xs">
              <span>Item purchased</span>
              <span className="text-[10px]">
                {formatDate2(new Date().toISOString())}
              </span>
            </span>
          </div>
          <span className="flex flex-col text-xs">
            <span>Purchased by</span>
            <span className="flex items-center">
              <span className="block w-5 h-5 p-0.5 rounded-full">
                <FaUserTie className="w-full h-full" />
              </span>
              <span className="bg-slate-200 px-1 text-[10px]">
                Djabir Idrissou
              </span>
            </span>
          </span>
        </div>
      ))}
    </div>
  );
};

const Expenses = () => {
  return (
    <div>
      {[1, 2, 3, 4].map((item, i) => (
        <div className="p-3 flex gap-40">
          <div className="flex gap-20">
            <span className="bg-green-700 p-2 flex text-xs items-center gap-1 text-white rounded-md">
              <FaClipboardList /> 201 - {item}
            </span>
            <span className="flex flex-col text-xs">
              <span>Item purchased</span>
              <span className="text-[10px]">
                {formatDate2(new Date().toISOString())}
              </span>
            </span>
          </div>
          <span className="flex flex-col text-xs">
            <span>Purchased by</span>
            <span className="flex items-center">
              <span className="block w-5 h-5 p-0.5 rounded-full">
                <FaUserTie className="w-full h-full" />
              </span>
              <span className="bg-slate-200 px-1 text-[10px]">
                Djabir Idrissou
              </span>
            </span>
          </span>
        </div>
      ))}
    </div>
  );
};

import React from "react";
import Chart from "react-apexcharts";

const Dashboard1: React.FC = () => {
  const data1 = {
    totalPurchaseOrders: 2,
    totalAmount: 1101.2,
    totalAmountPaid: 401.2,
    totalAmountRemaining: 700,
    statusBreakdown: [{ _id: "Delivered", count: 2 }],
    monthlyOrderTrends: [
      {
        month: 1,
        year: 2024,
        totalAmount: 0,
        totalAmountPaid: 0,
        totalAmountRemaining: 0,
      },
      {
        month: 12,
        year: 2024,
        totalAmount: 1101.2,
        totalAmountPaid: 401.2,
        totalAmountRemaining: 700,
      },
    ],
  };

  const data2 = {
    totalPurchaseOrders: 2,
    approvedPurchaseOrdersCount: 2,
    recentPurchaseOrders: [
      {
        _id: "676da35fd2cf9d4b5afd9308",
        description: "sghfjk",
        status: "Approved",
        createdAt: "2024-12-26T18:41:35.962Z",
        po_req_no: "JPR-002",
      },
      {
        _id: "676d62fd473c79a651b79af1",
        description: "We need steel",
        status: "Approved",
        createdAt: "2024-12-26T14:06:53.822Z",
        po_req_no: "JPR-001",
      },
    ],
    monthlyPurchaseOrders: [
      { month: 12, year: 2024, totalOrders: 2, totalAmount: 400.3 },
    ],
  };

  // ApexCharts Configuration
  const monthlyOrdersConfig: any = {
    series: [
      {
        name: "Total Orders",
        data: data2.monthlyPurchaseOrders.map((d) => d.totalOrders),
      },
      {
        name: "Total Amount",
        data: data2.monthlyPurchaseOrders.map((d) => d.totalAmount),
      },
    ],
    options: {
      chart: { type: "bar", height: 350 },
      xaxis: {
        categories: data2.monthlyPurchaseOrders.map(
          (d) => `${d.month}/${d.year}`
        ),
      },
      colors: ["#4CAF50", "#FF9800"],
    },
  };

  const financialBreakdownConfig: any = {
    series: [data1.totalAmountPaid, data1.totalAmountRemaining],
    options: {
      labels: ["Amount Paid", "Amount Remaining"],
      colors: ["#4CAF50", "#FF5722"],
      chart: { type: "donut" },
    },
  };

  return (
    <div className="p-6 space-y-8">
      {/* Summary Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white shadow p-6 rounded-lg">
          <h3 className="text-gray-600 text-sm">Total Purchase Orders</h3>
          <p className="text-xl font-semibold text-gray-800">
            {data1.totalPurchaseOrders}
          </p>
        </div>
        <div className="bg-white shadow p-6 rounded-lg">
          <h3 className="text-gray-600 text-sm">Total Amount</h3>
          <p className="text-xl font-semibold text-gray-800">
            ${data1.totalAmount.toFixed(2)}
          </p>
        </div>
        <div className="bg-white shadow p-6 rounded-lg">
          <h3 className="text-gray-600 text-sm">Amount Paid</h3>
          <p className="text-xl font-semibold text-green-600">
            ${data1.totalAmountPaid.toFixed(2)}
          </p>
        </div>
        <div className="bg-white shadow p-6 rounded-lg">
          <h3 className="text-gray-600 text-sm">Amount Remaining</h3>
          <p className="text-xl font-semibold text-red-600">
            ${data1.totalAmountRemaining.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monthly Orders Chart */}
        <div className="bg-white shadow p-6 rounded-lg">
          <h3 className="text-gray-600 text-lg mb-4">
            Monthly Purchase Orders
          </h3>
          <Chart
            options={monthlyOrdersConfig.options}
            series={monthlyOrdersConfig.series}
            type="bar"
            height={350}
          />
        </div>

        {/* Financial Breakdown Chart */}
        <div className="bg-white shadow p-6 rounded-lg">
          <h3 className="text-gray-600 text-lg mb-4">Financial Breakdown</h3>
          <Chart
            options={financialBreakdownConfig.options}
            series={financialBreakdownConfig.series}
            type="donut"
            height={350}
          />
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="bg-white shadow p-6 rounded-lg">
        <h3 className="text-gray-600 text-lg mb-4">Recent Purchase Orders</h3>
        <div className="space-y-4">
          {data2.recentPurchaseOrders.map((order) => (
            <div
              key={order._id}
              className="flex justify-between items-center border-b pb-2"
            >
              <div>
                <h4 className="text-gray-800 font-semibold">
                  {order.po_req_no}
                </h4>
                <p className="text-gray-500 text-sm">{order.description}</p>
              </div>
              <p
                className={`text-sm font-medium ${
                  order.status === "Approved"
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {order.status}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default P2PDashboard;
