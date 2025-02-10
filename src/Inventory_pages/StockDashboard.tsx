import { useFetchStockDashboardDataQuery } from "../redux/features/inventory/stock";
import chroma from "chroma-js";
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
import ReactApexChart from "react-apexcharts";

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

  const currentStockLevels = dashboardData?.data["current-stock-levels"];

  return (
    <div className="px-4 py-2">
      <h1 className="text-base text-[#000] font-extrabold uppercase">
        Stock Inventory Dashboard
      </h1>
      <div className="flex justify-between gap-2">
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
            className="shadow-sm"
          >
            <h3 className="font-medium text-[#555]">
              {key.replace(/([A-Z])/g, " $1").toUpperCase()}
            </h3>
            <p className="font-bold text-[#555] text-base">
              {key == "stockValue"
                ? formatNumber(value || "0") + " USD"
                : parseInt(value)?.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="flex mt-8 w-full gap-4">
        <div className="w-[60%] flex gap-2">
          {/* <h3 className="font-bold text-black">Current Stock Levels</h3>
          <StockLevelChart
            currentStockLevels={dashboardData?.data["current-stock-levels"]}
          /> */}
          <div className="w-1/2">
            <h3 className="text-[#000] font-bold">Top 5 Products</h3>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead className="text-xs">
                <tr>
                  <th className="border border-[#ddd] p-1">Name</th>
                  <th className="border border-[#ddd] p-1">Qty</th>
                  <th className="border border-[#ddd] p-1">Avg Price ($)</th>
                </tr>
              </thead>
              <tbody>
                {topProducts?.map((product) => (
                  <tr key={product.description}>
                    <td className="border border-[#ddd] p-1">
                      {product.description}
                    </td>
                    <td className="border border-[#ddd] p-1">
                      {product.in_stock}
                    </td>
                    <td className="border border-[#ddd] p-1">
                      {product.average_price?.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="w-1/2">
            <h3 className="text-[#000] font-bold">Top 5 Issued Products</h3>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead className="text-xs">
                <tr>
                  <th className="border border-[#ddd] p-1">Description</th>
                  <th className="border border-[#ddd] p-1">Qty Issued</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData?.data["top-5-issued-products"]?.map(
                  (product, i) => (
                    <tr key={i}>
                      <td className="border border-[#ddd] p-1">
                        {product.productName}
                      </td>
                      <td className="border border-[#ddd] p-1">
                        {product.totalIssued}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
        {/* Donut Chart */}
        <div className="w-[40%]">
          {categoryDistribution && (
            <CategoryDistributionChart
              categoryDistribution={categoryDistribution}
            />
          )}
        </div>
      </div>
{/* 
      {currentStockLevels && (
        <CurrentStockLevelsChart currentStockLevels={currentStockLevels} />
      )} */}

      <br />
      {/* <div className="w-2/3">
        {monthlyStockTrends && (
          <MonthlyStockTrendsChart monthlyStockTrends={monthlyStockTrends} />
        )}
      </div> */}
    </div>
  );
};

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

const CategoryDistributionChart = ({ categoryDistribution }: any) => {
  const labels = categoryDistribution?.map((item) => item.category);
  const series = categoryDistribution?.map((item) => item.total);

  const options: any = {
    chart: {
      type: "donut",
      height: 350,
    },
    labels: labels,
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
          legend: {
            position: "bottom",
          },
        },
      },
    ],
  };

  return (
    <div className="">
      <h3 className="font-bold text-black">Category Distribution</h3>
      <ReactApexChart
        options={options}
        series={series}
        type="donut"
        height={280}
      />
    </div>
  );
};

const MonthlyStockTrendsChart = ({ monthlyStockTrends }: any) => {
  // Extracting month labels and quantities
  const labels = monthlyStockTrends.map((item) => `${item.month}/${item.year}`);
  const seriesData = monthlyStockTrends.map((item) => item.totalQuantity);

  // Chart options
  const options: any = {
    chart: {
      type: "line",
      height: 350,
    },
    xaxis: {
      categories: labels,
      title: { text: "Months" },
    },
    yaxis: {
      title: { text: "Total Quantity" },
    },
    dataLabels: {
      enabled: true, // Display values on points
    },
    stroke: {
      curve: "smooth", // Smooth curve for the line
    },
    tooltip: {
      enabled: true,
      x: { format: "MM/yyyy" }, // Tooltip formatting
    },
    title: {
      text: "Monthly Stock Trends",
      align: "center",
    },
  };

  return (
    <div>
      {/* <h2>Monthly Stock Trends</h2> */}
      <ReactApexChart
        options={options}
        series={[{ name: "Total Quantity", data: seriesData }]}
        type="line"
        height={350}
      />
    </div>
  );
};

const CurrentStockLevelsChart = ({ currentStockLevels }) => {
  // Extract chart data
  const labels = currentStockLevels.map(
    (item) => `${item.code} (${item.description})`
  );
  const seriesData = currentStockLevels.map((item) => item.in_stock);

  // Chart options
  const options: any = {
    chart: {
      type: "bar",
      height: 350,
    },
    xaxis: {
      categories: labels,
      title: { text: "Items" },
    },
    yaxis: {
      title: { text: "Quantity in Stock" },
    },
    dataLabels: {
      enabled: true, // Display quantities on bars
    },
    colors: ["#4fa3f7"], // Set bar colors
    tooltip: {
      enabled: true,
    },
    title: {
      text: "Current Stock Levels",
      align: "center",
    },
  };

  return (
    <div>
      <h2 className="text-[#000] font-bold">Current Stock Levels</h2>
      <ReactApexChart
        options={options}
        series={[{ name: "Stock Quantity", data: seriesData }]}
        type="bar"
        height={350}
      />
    </div>
  );
};

export default StockDashboard;
