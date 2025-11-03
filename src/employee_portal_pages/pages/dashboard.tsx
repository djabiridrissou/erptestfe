import { useState, useEffect } from "react";
import {
  FaFileAlt,
  FaSearch,
  FaMoneyBillWave,
  FaFileContract,
  FaCalendarAlt,
  FaComment,
} from "react-icons/fa";
import PageLayout from "../components/layout/PageLayout";

import {
  Tag,
  Progress as AntProgress,
  Card,
  Tabs,
  Statistic,
  Table,
  Button as AntButton,
  Row,
  Col,
} from "antd";
const { TabPane } = Tabs;

const StaffDashboard = () => {
  const applications = [
    /* ... your data ... */
  ];
  const invoices = [
    {
      id: "INV-2023-001",
      company: "ABC Manufacturing Ltd",
      amount: "₵ 5,200.00",
      status: "Paid",
      // statusColor: "bg-green-100 text-green-800", // Will use AntD Tag colors
    },
    {
      id: "INV-2023-002",
      company: "Ghana Agro Ltd",
      amount: "₵ 3,750.00",
      status: "Pending",
      // statusColor: "bg-yellow-100 text-yellow-800",
    },
    {
      id: "INV-2023-003",
      company: "Ocean Fisheries",
      amount: "₵ 2,800.00",
      status: "Overdue",
      // statusColor: "bg-red-100 text-red-800",
    },
  ];
  const complaints = [
    /* ... your data ... */
  ];

  // Animate progress bars on mount - This is fine for Tailwind,
  // but if using AntD Progress, it handles its own animation.
  useEffect(() => {
    const progressBars = document.querySelectorAll(".progress-bar-tailwind"); // Renamed class to avoid conflict
    progressBars.forEach((bar) => {
      const width = bar.getAttribute("data-width");
      if (bar instanceof HTMLElement && width) {
        // Type guard
        bar.style.width = width;
      }
    });
  }, []);

  const getInvoiceStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return "success";
      case "pending":
        return "warning";
      case "overdue":
        return "error";
      default:
        return "default";
    }
  };

  const getComplaintStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "open":
      case "pending":
        return "error";
      case "resolved":
      case "closed":
        return "success";
      case "in progress":
        return "processing";
      default:
        return "default";
    }
  };

  const invoiceColumns = [
    {
      title: "Invoice #",
      dataIndex: "id",
      key: "id",
      responsive: ["sm"] as const,
    },
    { title: "Company", dataIndex: "company", key: "company" },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      responsive: ["md"] as const,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color={getInvoiceStatusColor(status)}>{status.toUpperCase()}</Tag>
      ),
    },
  ];

  return (
    <PageLayout
      title="Staff Dashboard"
      description="Overview of key metrics and activities."
    >
      <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-6">
        {/* Dashboard Overview Statistics */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8} xl={5}>
            <Card hoverable>
              <Statistic
                title="Pending Applications"
                value={24}
                prefix={<FaFileAlt className="text-green-700" />}
                valueStyle={{ color: "#3f8600" }}
              />
              <a
                href="#"
                className="text-green-700 text-sm font-medium mt-2 inline-block"
              >
                View all →
              </a>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8} xl={4}>
            <Card hoverable>
              <Statistic
                title="Active Permits"
                value={156}
                prefix={<FaFileContract className="text-blue-700" />}
                valueStyle={{ color: "#1890ff" }}
              />
              <a
                href="#"
                className="text-blue-700 text-sm font-medium mt-2 inline-block"
              >
                View registry →
              </a>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8} xl={4}>
            <Card hoverable>
              <Statistic
                title="Expired Permits"
                value={32}
                prefix={<FaFileContract className="text-red-700" />}
                valueStyle={{ color: "#cf1322" }}
              />
              <a
                href="#"
                className="text-red-700 text-sm font-medium mt-2 inline-block"
              >
                View registry →
              </a>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8} xl={5}>
            {" "}
            <Card hoverable>
              <Statistic
                title="Revenue Collected"
                value={"₵ 245,780"}
                prefix={<FaMoneyBillWave className="text-purple-700" />}
                valueStyle={{ color: "#722ed1" }}
              />
              <a
                href="#"
                className="text-purple-700 text-sm font-medium mt-2 inline-block"
              >
                View reports →
              </a>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8} xl={5}>
            <Card hoverable>
              <Statistic
                title="Pending Field Inspections"
                value={18}
                prefix={<FaSearch className="text-yellow-600" />}
                valueStyle={{ color: "#faad14" }}
              />
              <a
                href="#"
                className="text-yellow-600 text-sm font-medium mt-2 inline-block"
              >
                Schedule now →
              </a>
            </Card>
          </Col>
        </Row>

        {/* Monitoring & Field Sampling */}
        <Card title="Monitoring & Field Sampling">
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12} lg={8}>
              <Card
                title="Scheduled Inspections"
                size="small"
                extra={
                  <AntButton type="primary" size="small">
                    Schedule New
                  </AntButton>
                }
              >
                <div className="space-y-4">
                  {/* Sample Inspection Item 1 */}
                  <div className="flex items-start p-3 border rounded-md hover:shadow-sm">
                    <div className="bg-yellow-100 p-2 rounded-full mr-3 flex-shrink-0">
                      <FaCalendarAlt className="text-yellow-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">
                        ABC Manufacturing Ltd
                      </h4>
                      <p className="text-xs text-gray-500">
                        Tema Industrial Area
                      </p>
                      <p className="text-xs text-gray-400">
                        Scheduled: 20/06/2023
                      </p>
                    </div>
                  </div>
                  {/* Sample Inspection Item 2 */}
                  <div className="flex items-start p-3 border rounded-md hover:shadow-sm">
                    <div className="bg-blue-100 p-2 rounded-full mr-3 flex-shrink-0">
                      <FaCalendarAlt className="text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">Ghana Agro Ltd</h4>
                      <p className="text-xs text-gray-500">Kumasi</p>
                      <p className="text-xs text-gray-400">
                        Scheduled: 22/06/2023
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </Col>

            <Col xs={24} md={12} lg={8}>
              <Card
                title="Sampling Results"
                size="small"
                extra={
                  <AntButton type="link" size="small">
                    View All
                  </AntButton>
                }
              >
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1 items-center">
                      <span className="text-sm font-medium">
                        Effluent Quality
                      </span>
                      <AntProgress
                        percent={65}
                        size="small"
                        status="exception"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1 items-center">
                      <span className="text-sm font-medium">Air Quality</span>
                      <AntProgress percent={82} size="small" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1 items-center">
                      <span className="text-sm font-medium">Noise Levels</span>
                      <AntProgress
                        percent={45}
                        size="small"
                        status="exception"
                      />
                    </div>
                  </div>
                </div>
              </Card>
            </Col>

            <Col xs={24} md={24} lg={8}>
              <Card title="Compliance Status" size="small">
                <div className="text-center mb-4">
                  <AntProgress type="dashboard" percent={72} />
                  <p className="text-sm text-gray-600 mt-2">
                    Overall Compliance Rate
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Full Compliance</span>
                    <Tag color="success">42%</Tag>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Partial Compliance</span>
                    <Tag color="warning">35%</Tag>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Non-Compliance</span>
                    <Tag color="error">23%</Tag>
                  </div>
                </div>
                <div className="mt-4">
                  <h4 className="font-medium text-xs mb-2 text-gray-500 uppercase">
                    Recent Violations
                  </h4>
                  <ul className="space-y-1">
                    <li className="flex items-center text-xs">
                      <Tag color="error" className="mr-1">
                        High
                      </Tag>
                      Unauthorized discharge - XYZ Chemicals
                    </li>
                    <li className="flex items-center text-xs">
                      <Tag color="warning" className="mr-1">
                        Med
                      </Tag>
                      Exceeded emissions - ABC Manufacturing
                    </li>
                  </ul>
                </div>
              </Card>
            </Col>
          </Row>
        </Card>

        {/* Public & Stakeholder */}
        <Card title="Public & Stakeholder Interface">
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <h3 className="font-semibold text-md mb-3">Public Complaints</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {complaints.map((complaint, index) => (
                  <Card
                    key={index}
                    size="small"
                    hoverable
                    title={<span className="text-sm">{complaint.title}</span>}
                    extra={
                      <Tag color={getComplaintStatusColor(complaint.status)}>
                        {complaint.status}
                      </Tag>
                    }
                  >
                    <p className="text-xs text-gray-600 mb-2">
                      {complaint.description.substring(0, 100)}...
                    </p>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span>Submitted: {complaint.date}</span>
                      <AntButton type="link" size="small">
                        View Details
                      </AntButton>
                    </div>
                  </Card>
                ))}
              </div>
              {complaints.length > 3 && (
                <AntButton type="default" className="mt-4 w-full md:w-auto">
                  View All Complaints
                </AntButton>
              )}
            </Col>
            <Col xs={24} md={12}>
              <h3 className="font-semibold text-md mb-3">
                Public Portal Statistics
              </h3>
              <Card bordered={false} className="bg-gray-50">
                <Row gutter={16} className="mb-4">
                  <Col xs={12}>
                    <Card size="small">
                      <Statistic title="Monthly Visitors" value={1245} />
                    </Card>
                  </Col>
                  <Col xs={12}>
                    <Card size="small">
                      <Statistic title="Active Users" value={328} />
                    </Card>
                  </Col>
                </Row>
                <div className="mb-4">
                  <h4 className="font-medium text-sm mb-2">
                    Most Accessed Services
                  </h4>
                  {/* Simplified display */}
                  <Tag color="blue">Permit Application</Tag>
                  <Tag color="green">Compliance Guidelines</Tag>
                  <Tag color="purple">Environmental Laws</Tag>
                </div>
                <div>
                  <h4 className="font-medium text-sm mb-2">
                    Recent Public Activities
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-start text-xs">
                      <FaFileAlt className="text-blue-600 mr-2 mt-1 flex-shrink-0" />
                      <div>
                        New permit app: Kwame Industries{" "}
                        <span className="text-gray-400">(2h ago)</span>
                      </div>
                    </div>
                    <div className="flex items-start text-xs">
                      <FaComment className="text-green-600 mr-2 mt-1 flex-shrink-0" />
                      <div>
                        New public comment on regulations{" "}
                        <span className="text-gray-400">(1d ago)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
        </Card>
      </main>
    </PageLayout>
  );
};

export default StaffDashboard;
