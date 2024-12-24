import { useFetchStockDashboardDataQuery } from "../redux/features/inventory/stock";
import chroma from "chroma-js";

const StockDashboard = () => {
  const { data: dashboardData } = useFetchStockDashboardDataQuery({});

  console.log("dashboard data", dashboardData);
  return (
    <div>
      <StockDashboard1 />
    </div>
  );
};

import React from "react";
import { Line, Doughnut, Bar as Bar1 } from "react-chartjs-2";
import "chart.js/auto";
import { formatNumber } from "../utils/helperFunction";

const StockDashboard1: React.FC = () => {
  const { data: dashboardData } = useFetchStockDashboardDataQuery({});
  // Function to generate dynamic color palette based on the number of categories
  const generateColorPalette = (numCategories) => {
    return chroma.scale("Set3").mode("lab").colors(numCategories); // Using Set3 color palette as an example
  };

  const summaryStats = {
    lowStock: dashboardData?.data?.["low-stock"] || 0,
    zeroStock: dashboardData?.data?.["zero-stock"] || 0,
    totalProducts: dashboardData?.data?.["totalProducts"] || 0,
    stockValue: dashboardData?.data?.["stockValue"] || 0,
  };

  const categoryDistribution =
    dashboardData?.data && dashboardData?.data?.categoryDistribution;

  const monthlyStockTrends =
    dashboardData?.data && dashboardData?.data["monthlyStockTrends"];

  const topProducts = dashboardData && dashboardData?.data["five-top-products"];

  // Charts Data Configuration
  const categoryData: any = {
    labels: categoryDistribution?.map((category, i) => category._id),
    datasets: [
      {
        label: "Stock Distribution",
        data: categoryDistribution?.map((category) => category.total),
        backgroundColor: generateColorPalette(
          categoryDistribution?.length || 5
        ), // Generate colors dynamically
      },
    ],
  };

  const trendData = {
    labels: monthlyStockTrends?.map((trend) => `${trend.month}/${trend.year}`),
    datasets: [
      {
        label: "Monthly Stock Trends",
        data: monthlyStockTrends?.map((trend) => trend.totalQuantity),
        backgroundColor: "#FFC107",
        borderColor: "#FFA000",
        borderWidth: 1,
      },
    ],
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1 className="text-lg text-[#000] font-extrabold uppercase">
        Stock Inventory Dashboard
      </h1>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "10px",
        }}
      >
        {/* Summary Widgets */}
        {Object.entries(summaryStats)?.map(([key, value]) => (
          <div
            key={key}
            style={{
              flex: 1,
              padding: "20px",
              backgroundColor: "#f1f1f1",
              borderRadius: "8px",
              textAlign: "center",
            }}
          >
            <h3>{key.replace(/([A-Z])/g, " $1").toUpperCase()}</h3>
            <p>
              {key == "stockValue"
                ? formatNumber(value)
                : parseInt(value)?.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="flex mt-2.5 w-3/4">
        <div className="flex-1">
          <h3>Current Stock Levels</h3>

          <StockLevelChart
            currentStockLevels={dashboardData?.data["current-stock-levels"]}
          />
        </div>
        {/* Donut Chart */}
        <div className="">
          <h3>Category Distribution</h3>
          <Doughnut data={categoryData} width={80} />
        </div>

        {/* Bar Chart for Monthly Stock Trends */}
        <div className="flex-1 hidden">
          <h3>Monthly Stock Trends</h3>
          <Bar1
            data={trendData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: "top",
                },
              },
              scales: {
                x: {
                  grid: { display: false },
                },
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
        </div>
      </div>

      {/* Top Products */}
      <div className="w-full mt-5 flex gap-2">
        <div className="w-1/2">
          <h3>Top 5 Products</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th className="border border-[#ddd] p-2">Description</th>
                <th className="border border-[#ddd] p-2">Qty</th>
                <th className="border border-[#ddd] p-2">Average Price</th>
              </tr>
            </thead>
            <tbody>
              {topProducts?.map((product) => (
                <tr key={product.description}>
                  <td className="border border-[#ddd] p-2">
                    {product.description}
                  </td>
                  <td className="border border-[#ddd] p-2">
                    {product.in_stock}
                  </td>
                  <td className="border border-[#ddd] p-2">
                    ${product.average_price?.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="w-1/2">
          <h3>Top 5 Issued Products</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th className="border border-[#ddd] p-2">IS NO.</th>
                <th className="border border-[#ddd] p-2">Description</th>
                <th className="border border-[#ddd] p-2">Qty Issued</th>
              </tr>
            </thead>
            <tbody>
              {dashboardData?.data["top-5-issued-products"]?.map((product) => (
                <tr key={product.description}>
                  <td className="border border-[#ddd] p-2">
                    {product.description}
                  </td>
                  <td className="border border-[#ddd] p-2">
                    {product.in_stock}
                  </td>
                  <td className="border border-[#ddd] p-2">
                    ${product.average_price?.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const currentStockLevels = [
  {
    _id: "676a21ee67797aa93f2c7a3d",
    code: "ITM-1001",
    description: "Safety Goggles",
    category: "Tools",
    in_stock: 25,
  },
  {
    _id: "6769ea74692b533aa8caeb3c",
    code: "ITM-1002",
    description: "Steel Rod (12mm)",
    category: "Materials",
    in_stock: 9,
  },
  {
    _id: "676a303326ce134ec3f1176d",
    code: "ITM-1003",
    description: "Ayensuano Drilling",
    category: "Expense",
    in_stock: 2,
  },
  {
    _id: "676a2ed526ce134ec3f116b3",
    code: "ITM-1004",
    description: "Safety Boots",
    category: "Tools",
    in_stock: 0,
  },
];

const StockLevelChart = ({ currentStockLevels }) => {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart
        data={currentStockLevels}
        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="description" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="in_stock" fill="#4fa3f7" name="Stock Levels" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default StockDashboard;
