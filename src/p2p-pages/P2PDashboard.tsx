import { useState } from "react";
import { FaClipboardList, FaUserTie } from "react-icons/fa";
import { Link } from "react-router-dom";
import { formatDate2, formatNumber } from "../utils/helperFunction";
import { styles } from "../styles";
import { FiPlus } from "react-icons/fi";

const P2PDashboard = () => {
  const [activeTab, setActiveTab] = useState<string>("orders");

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  return (
    <>
      <div className="flex justify-end pr-4 mt-2">
        <button
          className={`${styles.primary_button} !bg-teal-200 !rounded-full !text-black !font-bold`}
        //   onClick={() => setAdd(true)}
        >
          <FiPlus size={18} />
          <span className="ml-1 max-md:hidden font-bold">Request</span>
        </button>
      </div>
      <div className="text-black px-4 flex gap-3 mt-2">
        <section className="w-[65%]">
          <div className=" shadow-custom w-full">
            <h1 className="font-bold p-2">Pending Items</h1>
            <section className="mt-4 grid grid-cols-2 gap-[20px] md:grid-cols-3 md:gap-[25px] lg:grid-cols-2 lg:gap-[25px] xl:grid-cols-2 xl:gap-[30px]">
              <div className={`w-[303px] h-[100px] p-[24px]`}>
                <Link
                  to={"/entities"}
                  className="flex flex-col justify-center items-center gap-[6px]"
                >
                  <span className="text-[15px]">Order Requests</span>
                  <span className="text-amber-400 text-[24px] font-bold">
                    {"0"}
                  </span>
                </Link>
              </div>

              {/* hidden (not displayed) */}
              <Link
                to={"/departments"}
                className={`w-[303px] h-[100px] p-[24px]`}
              >
                <div className="flex flex-col justify-center items-center gap-[6px]">
                  <span className="text-[15px]"> Expense Requests</span>
                  <span className="text-amber-400 text-[24px] font-bold">
                    {"0"}
                  </span>
                </div>
              </Link>
            </section>
            <section className="mt-8 grid grid-cols-2 gap-[20px] md:grid-cols-3 md:gap-[25px] lg:grid-cols-2 lg:gap-[25px] xl:grid-cols-2 xl:gap-[30px]">
              <div className={`w-[303px] h-[100px] p-[24px]`}>
                <Link
                  to={"/entities"}
                  className="flex flex-col justify-center items-center gap-[6px]"
                >
                  <span className="text-[15px]">Orders Pending Approval</span>
                  <span className="text-amber-400 text-[24px] font-bold">
                    {"13"}
                  </span>
                </Link>
              </div>

              <Link
                to={"/departments"}
                className={`w-[303px] h-[100px] p-[24px]`}
              >
                <div className="flex flex-col justify-center items-center gap-[6px]">
                  <span className="text-[15px]">Expenses Pending Requests</span>
                  <span className="text-amber-400 text-[24px] font-bold">
                    {"1"}
                  </span>
                </div>
              </Link>
            </section>
          </div>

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

          <div className="shadow-custom w-full mt-8">
            {/* <h2 className="font-bold p-2">Spend tracker</h2> */}
            <hr />
            <br />
            {/* {[1, 2, 3].map((_, i) => (
              <Tracker />
            ))}{" "} */}
          </div>
        </section>

        <section className="w-[35%]">
          <div className="shadow-custom w-full">
            <h2 className="font-bold p-2">RESERVED RESERVED RESERVED RESERVED RESERVED</h2>
            {/* <Comments /> */}
          </div>
        </section>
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

const Comments = () => {
  return (
    <div>
      {[1, 2, 3].map((item, i) => (
        <div className="p-3 flex mb-2">
          <span className="block w-5 h-5 p-0.5 rounded-full text-xs">
            <FaUserTie className="w-full h-full" />
          </span>

          <div className="shadow-custom w-10/12 px-1">
            <span className="px-1 text-[10px] font-bold">Djabir Idrissou</span>
            <span className="px-1 text-[8px]">13 days ago</span>

            <p className="mt-4 text-xs">
              I think I accidentally ordered for 4 hammers. I think I
              accidentally
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

const Tracker = () => {
  // Mock Data (can be dynamic from props or state)
  const budget = 50000.0;
  const currentSpend = 12096.45;
  const pendingRequests = 0.0;
  const variance = budget - currentSpend;
  const variancePercentage = ((variance / budget) * 100).toFixed(0);

  return (
    <div className="p-4 bg-white shadow rounded-md w-full  text-gray-700 mb-3 ">
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-medium">Dummy - Dummy</h2>
        <span className="text-xs text-gray-500">
          Jan 01, 2023 - Dec 31, 2023
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 h-2 rounded mb-4 overflow-hidden">
        <div
          className="h-full bg-green-700 transition-all duration-300"
          style={{ width: `${(currentSpend / budget) * 100}%` }}
        ></div>
      </div>

      {/* Budget Information */}
      <div className="flex flex-col space-y-1 text-xs font-bold">
        <div className="flex justify-between">
          <span>Budget</span>
          <span className="font-bold">{formatNumber(budget)} USD</span>
        </div>
        <div className="flex justify-between">
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-700 rounded-full"></div> Current
            spend
          </span>
          <span className="font-bold">{formatNumber(currentSpend)} USD</span>
        </div>
        <div className="flex justify-between">
          <span>Variance</span>
          <span className="font-bold">
            ({variancePercentage}%) {formatNumber(variance)} USD
          </span>
        </div>
      </div>

      {/* Pending Requests */}
      <div className="mt-4 px-3 py-2 bg-yellow-100 text-yellow-700 rounded-md text-sm">
        Pending requests: {pendingRequests.toFixed(2)} USD
      </div>
    </div>
  );
};

import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

// const Dashboard = () => {
//   // Replace these values with fetched totals
//   const orderTotals = {
//     pending: 4000,
//     approved: 2000,
//     denied: 409,
//   };

//   const expenseTotals = {
//     pending: 4000,
//     approved: 2000,
//     denied: 409,
//   };

//   // Bar chart data for visualization
//   const data = {
//     labels: ["Pending", "Approved", "Denied"],
//     datasets: [
//       {
//         label: "Order Requests",
//         data: [orderTotals.pending, orderTotals.approved, orderTotals.denied],
//         backgroundColor: "rgba(255, 165, 0, 0.6)",
//       },
//       {
//         label: "Expense Requests",
//         data: [expenseTotals.pending, expenseTotals.approved, expenseTotals.denied],
//         backgroundColor: "rgba(54, 162, 235, 0.6)",
//       },
//     ],
//   };

//   const options = {
//     responsive: true,
//     plugins: {
//       legend: {
//         position: "top",
//       },
//       title: {
//         display: true,
//         text: "Requests Overview",
//       },
//     },
//   };

//   return (
//     <div className="p-4">
//       {/* Display Request Totals */}
//       <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
//         <div className="w-full h-[100px] bg-gray-100 rounded-lg shadow-md flex flex-col justify-center items-center">
//           <Link to="/order-requests" className="flex flex-col justify-center items-center">
//             <span className="text-gray-700 text-[15px]">Order Requests</span>
//             <span className="text-amber-400 text-[24px] font-bold">
//               {orderTotals.pending + orderTotals.approved + orderTotals.denied}
//             </span>
//           </Link>
//         </div>

//         <div className="w-full h-[100px] bg-gray-100 rounded-lg shadow-md flex flex-col justify-center items-center">
//           <Link to="/expense-requests" className="flex flex-col justify-center items-center">
//             <span className="text-gray-700 text-[15px]">Expense Requests</span>
//             <span className="text-blue-400 text-[24px] font-bold">
//               {expenseTotals.pending + expenseTotals.approved + expenseTotals.denied}
//             </span>
//           </Link>
//         </div>
//       </section>

//       {/* Chart for Visualization */}
//       <div className="mt-8 bg-white p-4 rounded-lg shadow-md">
//         <Bar data={data} options={options} />
//       </div>
//     </div>
//   );
// };



export default P2PDashboard;
