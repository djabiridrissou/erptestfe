import { Pagination } from "antd";
import React, { useState } from "react";
import { FaClipboardList, FaUserCircle } from "react-icons/fa"; // For user icons
import { FiPlus } from "react-icons/fi";
import { styles } from "../styles";
import { AiOutlineSearch } from "react-icons/ai";
import { PiExportBold } from "react-icons/pi";

const dummyData = [
  {
    id: 184,
    dueDate: "Mar 22, 2023",
    department: "Queens - Project 1",
    submittedDate: "Mar 15, 2023",
    lineItems: 1,
    amount: "10,000.00 USD",
    approver: "Monica Gelier",
  },
  {
    id: 183,
    dueDate: "Mar 21, 2023",
    department: "Queens - Project 1",
    submittedDate: "Mar 14, 2023",
    lineItems: 1,
    amount: "13.49 USD",
    approver: "Monica Gelier",
  },
  {
    id: 179,
    dueDate: "Mar 16, 2023",
    department: "Manhattan - InfoSec",
    submittedDate: "Mar 09, 2023",
    lineItems: 3,
    amount: "39.93 USD",
    approver: "Monica Gelier",
  },
  {
    id: 178,
    dueDate: "Mar 16, 2023",
    department: "Queens - Project 1",
    submittedDate: "Mar 09, 2023",
    lineItems: 1,
    amount: "1,899.85 USD",
    approver: "Monica Gelier",
  },
];

const Requests = () => {
  const [add, setAdd] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");

  const [activeTab, setActiveTab] = useState<string>("pending");

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  const handleChangePage = (page: any) => {
    setPage(page);
  };
  return (
    <div className="p-5">
      <h1 className="text-xl font-semibold mb-4">Order Status</h1>

      <nav className=" shadow-sm font-bold">
        <div className="flex gap-4">
          <button
            className={`w-[80px] border-b-2 ${
              activeTab === "all" ? "border-b-green-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("all")}
          >
            All 16
          </button>
          <button
            className={`w-[80px] border-b-2 ${
              activeTab === "pending" ? "border-b-green-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("pending")}
          >
            Pending 4
          </button>
          <button
            className={`w-[80px] border-b-2 ${
              activeTab === "approved" ? "border-b-green-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("approved")}
          >
            Approved 4
          </button>
          <button
            className={`w-[80px] border-b-2 ${
              activeTab === "denied" ? "border-b-green-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("denied")}
          >
            Denied 4
          </button>
          <button
            className={`w-[80px] border-b-2 ${
              activeTab === "received" ? "border-b-green-700" : ""
            } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
            onClick={() => handleTabClick("received")}
          >
            Received 4
          </button>
        </div>
      </nav>
      <main className="bg-white p-2">
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-1 items-center">
            <span className="max-md:hidden">Show</span>
            <select
              name="limit"
              id="limit"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className={`text-[14px] px-[1rem] py-[0.2rem] border border-gray-400 rounded-[0.25rem] shadow-md placeholder-[#8391a2] focus:ring-[0.3px] focus:ring-gray-300 focus:border-gray-500`}
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="max-md:hidden">entries</span>
          </div>
          <div className="flex relative w-[25%] max-md:w-[55%]">
            <input
              type="text"
              name="search"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
              placeholder="Search..."
              className={`w-full px-[1rem] border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#39afd1] focus:border-transparent transition duration-200`}
            />
            <AiOutlineSearch
              size={18}
              className="absolute right-3 top-[50%] transform -translate-y-1/2 text-gray-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              className={`${styles.primary_button}`}
              // onClick={() => exportData("employees/export", "Employee_list")}
            >
              <PiExportBold size={15} />
              <span className="ml-2 max-md:hidden font-medium">Export</span>
            </button>
            <button
              className={`${styles.primary_button} text-xs`}
              onClick={() => setAdd(true)}
            >
              <FiPlus size={15} />
              <span className="max-md:hidden">Request Order</span>
            </button>
          </div>
        </div>
        <hr />
        <div className="space-y-0">
          {dummyData.map((order) => (
            <div
              key={order.id}
              className="p-4 border shadow-sm flex justify-between items-center"
            >
              {/* Left Section */}
              <div className="flex gap-4">
                <div>
                  <span className="bg-amber-400 px-3 py-1 text-xs font-semibold rounded flex items-center text-white">
                    <FaClipboardList />
                    {order.id}
                  </span>
                  <p className="text-xs text-gray-600">
                    <span className="font-medium">Line Items:</span>{" "}
                    {order.lineItems}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Line Items:</span>{" "}
                    {order.lineItems}
                  </p>
                  <p className="text-xs text-gray-500">
                    Due Date: {order.dueDate}
                  </p>
                  <p className="text-xs text-gray-500">
                    Submitted: {order.submittedDate}
                  </p>
                </div>
              </div>

              {/* Center Section */}
              <div className="text-sm">
                <p>
                  <span className="font-medium">Department:</span>{" "}
                  {order.department}
                </p>
                <p className="font-semibold">{order.amount}</p>
              </div>

              {/* Right Section */}
              <div className="flex items-center gap-2">
                <FaUserCircle size={20} className="text-gray-700" />
                <p className="text-xs bg-gray-100 px-2 py-1 rounded">
                  {order.approver}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="flex  mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={100}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </main>
    </div>
  );
};

export default Requests;
