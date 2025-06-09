// src/pages/StockDashboard.tsx

import React from "react";
import { useFetchStockDashboardDataQuery } from "../redux/features/inventory/stock";
import { Row, Col, Typography, Spin, Flex } from "antd";
import {
  DollarCircleOutlined,
  WarningOutlined,
  StopOutlined,
  AppstoreOutlined,
} from "@ant-design/icons";
import { SummaryCard } from "./dashboard/SummaryCard";
import { MonthlyTrendsChart } from "./dashboard/MonthlyTrendsChart";
import { CategoryPieChart } from "./dashboard/CategoryPieChart";
import { TopProductsTable } from "./dashboard/TopProductsTable";

const { Title } = Typography;

const StockDashboard = () => {
  // 1. Fetch data in one central place
  const { data: dashboardData, isLoading } = useFetchStockDashboardDataQuery({});

  // 2. Show a full-page loader for a better initial experience
  if (isLoading) {
    return (
      <Flex align="center" justify="center" style={{ minHeight: "80vh" }}>
        <Spin size="large" />
      </Flex>
    );
  }

  // 3. Safely destructure data with default fallbacks
  const data = dashboardData?.data || {};
  const summaryStats = [
    {
      title: "Total Stock Value",
      value: data.stockValue || 0,
      icon: <DollarCircleOutlined />,
      color: "#3f8600",
      prefix: "$",
    },
    {
      title: "Total Products",
      value: data.totalProducts || 0,
      icon: <AppstoreOutlined />,
      color: "#1677ff",
    },
    {
      title: "Low Stock Items",
      value: data["low-stock"] || 0,
      icon: <WarningOutlined />,
      color: "#faad14",
    },
    {
      title: "Out of Stock Items",
      value: data["zero-stock"] || 0,
      icon: <StopOutlined />,
      color: "#cf1322",
    },
  ];

  return (
    <div className="p-4 sm:p-6 bg-gray-50/50 min-h-screen">
      <Title level={2} className="mb-6">
        Stock Inventory Dashboard
      </Title>

      {/* Summary Cards Section */}
      <Row gutter={[16, 16]}>
        {summaryStats.map((stat) => (
          // 4. Responsive columns: 4 on large, 2 on medium, 1 on small screens
          <Col xs={24} md={12} lg={6} key={stat.title}>
            <SummaryCard {...stat} />
          </Col>
        ))}
      </Row>

      {/* Main Charts Section */}
      <Row gutter={[16, 16]} className="mt-6">
        <Col xs={24} lg={16}>
          <MonthlyTrendsChart data={data.monthlyStockTrends || []} />
        </Col>
        <Col xs={24} lg={8}>
          <CategoryPieChart data={data.categoryDistribution || []} />
        </Col>
      </Row>

      {/* Top Products Tables Section */}
      <Row gutter={[16, 16]} className="mt-6">
        <Col xs={24} lg={12}>
          <TopProductsTable
            title="Top 5 Products by Stock"
            data={data["five-top-products"] || []}
            columns={[
              { title: "Name", dataIndex: "description" },
              { title: "Qty in Stock", dataIndex: "in_stock", align: 'right' },
              {
                title: "Avg Price",
                dataIndex: "average_price",
                align: 'right',
                render: (val) => `$${val?.toFixed(2)}`,
              },
            ]}
          />
        </Col>
        <Col xs={24} lg={12}>
          <TopProductsTable
            title="Top 5 Issued Products"
            data={data["top-5-issued-products"] || []}
            columns={[
              { title: "Name", dataIndex: "productName" },
              { title: "Total Qty Issued", dataIndex: "totalIssued", align: 'right' },
            ]}
          />
        </Col>
      </Row>
    </div>
  );
};

export default StockDashboard;