import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import CreateExpenseRequest from "./CreateExpenseRequest";
import CreateOrderRequest from "./CreateOrderRequest";
import OrderRequistions from "./OrderRequistions";
import ExpenseRequisitions from "./ExpenseRequisitions";

const AllRequistions = () => {
  PageTitle("Requisitions | Inventory");

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedForm, setSelectedForm] = useState("");
  const [request, setRequest] = useState(false);

  const [activeTab, setActiveTab] = useState<string>("orders");

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  const openForm = (type) => {
    setSelectedForm(type);
    setDropdownOpen(false);
  };

  return (
    <>
      {request && <CreateOrderRequest setOpen={setRequest} />}

      {selectedForm === "Expense" && (
        <CreateExpenseRequest setOpen={openForm} />
      )}

      <div className="flex justify-between px-4 mt-2">
        <nav className=" shadow-sm text-black font-bold text-base">
          <div className="flex gap-4">
            <button
              className={`w-[80px] border-b-2 ${
                activeTab === "orders" ? "border-b-4 border-b-green-700" : ""
              } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
              onClick={() => handleTabClick("orders")}
            >
              Orders
            </button>
            <button
              className={`w-[80px] border-b-2 ${
                activeTab === "expenses" ? "border-b-4 border-b-green-700" : ""
              } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
              onClick={() => handleTabClick("expenses")}
            >
              Expenses
            </button>
          </div>
        </nav>

        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="relative flex items-center gap-2">
            <button
              className={`${styles.primary_button} text-xs flex items-center`}
              onClick={() => setRequest(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Request</span>
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute top-full mt-1 -ml-14 left-0  bg-white border shadow-md rounded w-40 z-[1000]">
                <button
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                  onClick={() => openForm("Order")}
                >
                  Order
                </button>
                <hr />
                <button
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                  onClick={() => openForm("Expense")}
                  disabled
                >
                  Expense
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <br />

      {activeTab === "orders" ? <OrderRequistions /> : <ExpenseRequisitions />}
    </>
  );
};

export default AllRequistions;
