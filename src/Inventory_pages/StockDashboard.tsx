import { useFetchStockDashboardDataQuery } from "../redux/features/inventory/stock";
import chroma from 'chroma-js';

var colorPalette = [
  "#01BFD6",
  "#5564BE",
  "#F7A600",
  "#EDCD24",
  "#F74F58",
  "#c05bba",
  "#88a364",
  "#c6ec6d",
  "#0a6ea5",
  "#567857",
  "#0c3aa4",
  "#75a8d5",
  "#2fdf99",
  "#1f9e1e",
  "#349701",
  "#57adc2",
  "#2564d1",
  "#387367",
  "#b713ae",
  "#316ea8",
  "#b54690",
  "#d2e92f",
  "#36d9b5",
  "#ebd348",
  "#149c07",
  "#d7a475",
  "#72ffa1",
  "#f751a9",
  "#3051e8",
  "#5810af",
  "#00D8B6",
  "#008FFB",
  "#FEB019",
  "#FF4560",
  "#775DD0",
  "#90b1e7",
  "#33d6d1",
  "#868426",
  "#eee75b",
  "#f9f9f9",
  "#16eecc",
  "#130e6f",
  "#e90c7f",
  "#e9cf33",
  "#48fd83",
  "#250be1",
  "#29e664",
  "#9a35c7",
];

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
import { Line, Doughnut, Bar } from "react-chartjs-2";
import "chart.js/auto";
import { formatNumber } from "../utils/helperFunction";

const StockDashboard1: React.FC = () => {
  const { data: dashboardData } = useFetchStockDashboardDataQuery({});
    // Function to generate dynamic color palette based on the number of categories
const generateColorPalette = (numCategories) => {
    return chroma.scale('Set3').mode('lab').colors(numCategories); // Using Set3 color palette as an example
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
        backgroundColor: generateColorPalette(categoryDistribution?.length || 5), // Generate colors dynamically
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
      <div className="flex mt-2.5 w-1/2">
        {/* Donut Chart */}
        <div className="flex-1">
          <h3>Category Distribution</h3>
          <Doughnut data={categoryData} width={80} />
        </div>

        {/* Bar Chart for Monthly Stock Trends */}
        <div className="flex-1">
          <h3>Monthly Stock Trends</h3>
          <Bar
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

export default StockDashboard;
