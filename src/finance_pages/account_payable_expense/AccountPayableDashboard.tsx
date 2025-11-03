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
import Loader from "../../components/Loader";
import { formatDate2, formatNumber } from "../../utils/helperFunction";

const AccountPayableDashboard = () => {
  PageTitle("Dashboard | AP");

  const { data: apData, isLoading } = useFetchExpenseAPDashboardDataQuery({});
  const paymentStatusData = apData && apData?.data?.invoiceStatusBreakdown;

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
import { useFetchExpenseAPDashboardDataQuery } from "../../redux/features/finance/expense_payable";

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
