import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useFetchAPDashboardDataQuery } from "../../redux/features/finance/accounts_payable";
import Loader from "../../components/Loader";
import { formatDate2, formatNumber } from "../../utils/helperFunction";

const AccountPayableDashboard = () => {
  PageTitle("Dashboard | AP");

  const { data: apData, isLoading } = useFetchAPDashboardDataQuery({});
  const paymentStatusData = apData && apData?.data?.paymentStatusData;

  const barChartData = apData?.data?.barChartData;

  const overdueData = apData?.data?.overdueData;

  const trendsData = apData?.data?.monthlyPaymentTrends;

  const COLORS = {
    Unpaid: "#FFBB28",
    Paid: "#00C49F",
    PartiallyPaid: "#FF8042",
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <h1 className="text-xl font-bold text-gray-700">
        Accounts Payable Dashboard
      </h1>

      <section className="grid lg:grid-cols-3 gap-6">
        {/* Status Overview */}
        <div className="bg-white shadow rounded p-4">
          <h2 className="text-lg font-semibold text-gray-700">
            Payment Status
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={paymentStatusData}
                cx="50%"
                cy="50%"
                label
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {paymentStatusData?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                ))}
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Pending and Paid Bar Chart */}
        <div className="bg-white shadow rounded p-4 col-span-2">
          <h2 className="text-lg font-semibold text-gray-700">
            Monthly Payments Overview
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={barChartData}
              margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            >
              <XAxis dataKey="month" stroke="#8884d8" />
              <YAxis stroke="#8884d8" />
              <Tooltip />
              <Legend />
              <Bar dataKey="pending" fill="#FFBB28" name="Pending Payments" />
              <Bar dataKey="paid" fill="#00C49F" name="Paid Invoices" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        {/* Overdue Invoices */}
        <div className="bg-white shadow rounded p-4">
          <h2 className="text-lg font-semibold text-gray-700">
            Overdue Invoices
          </h2>
          <table className="min-w-full table-auto border-collapse border border-gray-200">
            <thead>
              <tr>
                <th className="border border-gray-300 px-4 py-2">No.</th>
                <th className="border border-gray-300 px-4 py-2 hidden">
                  Supplier
                </th>
                <th className="border border-gray-300 px-4 py-2">Due Date</th>
                <th className="border border-gray-300 px-4 py-2 text-right">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {overdueData?.map((item, index) => (
                <tr key={index}>
                  <td className="border border-gray-300 px-4 py-2 text-center">
                    {item.invoice_no}
                  </td>
                  <td
                    className="border border-gray-300 px-4 py-2 text-center truncate-25 hidden"
                    title={item.supplier_id}
                  >
                    {item.supplier_id}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-center">
                    {formatDate2(item.due_date)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-right">
                    {formatNumber(item.gross_amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Invoice Actions */}
        <div className="bg-white shadow rounded p-4">
          <h2 className="text-lg font-semibold text-gray-700">Quick Actions</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li className="text-gray-600">Process New Supplier Invoice</li>
            <li className="text-gray-600">Review Pending Payments</li>
            <li className="text-gray-600">Resolve Overdue Invoices</li>
            <li className="text-gray-600">Generate Payment Vouchers</li>
          </ul>
        </div>
      </section>
      {/* <MonthlyPaymentTrends trendsData={trendsData} /> */}
    </div>
  );
};

import React from "react";
import { Line } from "react-chartjs-2";
import { PageTitle } from "../../utils/PageTitle";

interface MonthlyPaymentTrendsProps {
  trendsData: { month: string; totalPaid: number }[];
}

const MonthlyPaymentTrends: React.FC<MonthlyPaymentTrendsProps> = ({
  trendsData,
}) => {
  // Data for the chart
  const chartData = {
    labels: trendsData?.map((data) => data.month), // Months
    datasets: [
      {
        label: "Total Payments ($)",
        data: trendsData?.map((data) => data.totalPaid),
        backgroundColor: "rgba(54, 162, 235, 0.2)",
        borderColor: "rgba(54, 162, 235, 1)",
        borderWidth: 2,
        tension: 0.3, // For smooth curves
      },
    ],
  };

  // Options for the chart
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => `$${context.raw.toLocaleString()}`, // Format as currency
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Total Paid ($)",
        },
      },
      x: {
        title: {
          display: true,
          text: "Months",
        },
      },
    },
  };

  return (
    <div style={{ height: "400px", padding: "20px" }}>
      <h2 style={{ marginBottom: "20px" }}>Monthly Payment Trends</h2>
      <Line data={chartData} options={chartOptions} />
    </div>
  );
};

export default AccountPayableDashboard;








// import React from 'react';
// import { useFetchAPDashboardDataQuery } from '../../redux/features/finance/accounts_payable';
// import { Row, Col } from 'antd';
// import Loader from '../../components/Loader';
// import { PageTitle } from '../../utils/PageTitle';
// import { Card, Typography } from 'antd';
// import ReactApexChart from 'react-apexcharts';
// import { ApexOptions } from 'apexcharts';


// // Import the new, specialized components
// const { Title } = Typography;

// const AccountPayableDashboard = () => {
//   PageTitle("Dashboard | AP");

//   const { data: apData, isLoading } = useFetchAPDashboardDataQuery({});

//   if (isLoading) {
//     return <Loader />;
//   }

//   // Safely destructure data with default fallbacks
//   const data = apData?.data || {};

//   return (
//     <div className="p-4 sm:p-6 bg-gray-50/50 min-h-screen">
//       <Title level={2} className="mb-6">Accounts Payable Dashboard</Title>

//       <Row gutter={[24, 24]}>
//         {/* Row 1: Pie Chart and Bar Chart */}
//         <Col xs={24} lg={8}>
//           <PaymentStatusPieChart data={data.paymentStatusData || []} />
//         </Col>
//         <Col xs={24} lg={16}>
//           <MonthlyOverviewBarChart data={data.barChartData || []} />
//         </Col>

//         {/* Row 2: Overdue Invoices and Quick Actions */}
//         <Col xs={24} lg={16}>
//           <OverdueInvoicesTable data={data.overdueData || []} />
//         </Col>
//         <Col xs={24} lg={8}>
//           <QuickActionsCard />
//         </Col>

//         {/* Row 3: Monthly Trends Chart */}
//         <Col xs={24}>
//             <PaymentTrendsAreaChart data={data.monthlyPaymentTrends || []} />
//         </Col>
//       </Row>
//     </div>
//   );
// };


// interface PaymentStatusPieChartProps {
//   data: { name: string; value: number }[];
// }

// const COLORS: { [key: string]: string } = {
//   Unpaid: "#FFBB28",
//   Paid: "#00C49F",
//   PartiallyPaid: "#FF8042",
// };

// export const PaymentStatusPieChart: React.FC<PaymentStatusPieChartProps> = ({ data }) => {
//   const labels = data.map(item => item.name);
//   const series = data.map(item => item.value);

//   const options: ApexOptions = {
//     chart: { type: 'donut', height: 350 },
//     labels: labels,
//     colors: labels.map(label => COLORS[label] || '#cccccc'),
//     legend: { position: 'bottom' },
//     responsive: [{
//       breakpoint: 480,
//       options: {
//         chart: { width: 200 },
//         legend: { position: 'bottom' },
//       },
//     }],
//     dataLabels: {
//       formatter: (val, opts) => opts.w.globals.labels[opts.seriesIndex],
//     },
//   };

//   return (
//     <Card>
//       <Typography.Title level={5} className="mb-4">Invoice Payment Status</Typography.Title>
//       <ReactApexChart options={options} series={series} type="donut" height={300} />
//     </Card>
//   );
// };



// interface MonthlyOverviewBarChartProps {
//   data: { month: string; pending: number; paid: number }[];
// }

// export const MonthlyOverviewBarChart: React.FC<MonthlyOverviewBarChartProps> = ({ data }) => {
//   const options: ApexOptions = {
//     chart: {
//       type: 'bar',
//       height: 350,
//       stacked: true,
//       toolbar: { show: false },
//     },
//     plotOptions: { bar: { horizontal: false, columnWidth: '50%' } },
//     xaxis: {
//       categories: data.map(item => item.month),
//       labels: { style: { colors: '#8c8c8c' } },
//     },
//     yaxis: { labels: { style: { colors: '#8c8c8c' } } },
//     legend: { position: 'top', horizontalAlign: 'left' },
//     colors: ["#FFBB28", "#00C49F"],
//     grid: { borderColor: '#f0f0f0', strokeDashArray: 4 },
//     tooltip: { y: { formatter: (val) => `$${val.toLocaleString()}` } },
//   };

//   const series = [
//     { name: 'Pending Payments', data: data.map(item => item.pending) },
//     { name: 'Paid Invoices', data: data.map(item => item.paid) },
//   ];

//   return (
//     <Card>
//       <Typography.Title level={5} className="mb-4">Monthly Payments Overview</Typography.Title>
//       <ReactApexChart options={options} series={series} type="bar" height={300} />
//     </Card>
//   );
// };


// import {  Table, Tag } from 'antd';
// import type { TableProps } from 'antd';
// import { formatDate2, formatNumber } from '../../utils/helperFunction';

// interface OverdueInvoicesTableProps {
//   data: { invoice_no: string; due_date: string; gross_amount: number; supplier_id: string }[];
// }

// const columns: TableProps<any>['columns'] = [
//   { title: 'Invoice No.', dataIndex: 'invoice_no' },
//   { title: 'Supplier', dataIndex: 'supplier_id', responsive: ['md'] }, // Hide on small screens
//   {
//     title: 'Due Date',
//     dataIndex: 'due_date',
//     render: (date) => formatDate2(date),
//   },
//   {
//     title: 'Amount',
//     dataIndex: 'gross_amount',
//     align: 'right',
//     render: (amount) => (
//       <Tag color="red" style={{ fontSize: '14px' }}>
//         ${formatNumber(amount)}
//       </Tag>
//     ),
//   },
// ];

// export const OverdueInvoicesTable: React.FC<OverdueInvoicesTableProps> = ({ data }) => {
//   return (
//     <Card>
//       <Typography.Title level={5} className="mb-4">Overdue Invoices</Typography.Title>
//       <Table
//         dataSource={data}
//         columns={columns}
//         pagination={{ pageSize: 5 }} // Add pagination for long lists
//         size="small"
//         rowKey="invoice_no"
//       />
//     </Card>
//   );
// };


// import {  Button, Space } from 'antd';
// import {
//   PlusCircleOutlined,
//   ExclamationCircleOutlined,
//   AuditOutlined,
//   SolutionOutlined,
// } from '@ant-design/icons';

// export const QuickActionsCard: React.FC = () => {
//   return (
//     <Card>
//       <Typography.Title level={5} className="mb-4">Quick Actions</Typography.Title>
//       <Space direction="vertical" style={{ width: '100%' }}>
//         <Button icon={<PlusCircleOutlined />} type="primary" block>
//           Process New Invoice
//         </Button>
//         <Button icon={<AuditOutlined />} block>
//           Review Pending Payments
//         </Button>
//         <Button icon={<ExclamationCircleOutlined />} block danger>
//           Resolve Overdue Invoices
//         </Button>
//         <Button icon={<SolutionOutlined />} block>
//           Generate Payment Vouchers
//         </Button>
//       </Space>
//     </Card>
//   );
// };



// interface PaymentTrendsAreaChartProps {
//   data: { month: string; totalPaid: number }[];
// }

// export const PaymentTrendsAreaChart: React.FC<PaymentTrendsAreaChartProps> = ({ data }) => {
//     const options: ApexOptions = {
//     chart: {
//       type: 'area',
//       height: 350,
//       toolbar: { show: false },
//       zoom: { enabled: false },
//     },
//     dataLabels: { enabled: false },
//     stroke: { curve: 'smooth', width: 3 },
//     xaxis: {
//       categories: data.map(item => item.month),
//       labels: { style: { colors: '#8c8c8c' } },
//     },
//     yaxis: {
//       labels: { 
//         style: { colors: '#8c8c8c' },
//         formatter: (val) => `$${(val / 1000).toFixed(0)}k` // Format large numbers
//       },
//     },
//     fill: {
//       type: 'gradient',
//       gradient: {
//         shadeIntensity: 1,
//         opacityFrom: 0.7,
//         opacityTo: 0.1,
//         stops: [0, 90, 100],
//       },
//     },
//     tooltip: { theme: 'light', y: { formatter: (val) => `$${val.toLocaleString()}` } },
//     grid: { borderColor: '#f0f0f0', strokeDashArray: 4 },
//   };

//   const series = [{ name: 'Total Payments', data: data.map(item => item.totalPaid) }];

//   return (
//     <Card>
//       <Typography.Title level={5} className="mb-4">Monthly Payment Trends</Typography.Title>
//       <ReactApexChart options={options} series={series} type="area" height={300} />
//     </Card>
//   );
// };

// export default AccountPayableDashboard;

