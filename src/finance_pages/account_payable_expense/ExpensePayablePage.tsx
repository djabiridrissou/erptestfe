import { useEffect, useRef, useState } from "react";
import { MdOutlineSkipNext, MdOutlineSkipPrevious } from "react-icons/md";
import InvoiceProcessing from "./InvoiceProcessing";
import InvoiceVerification from "./InvoiceVerification";
import PendingPayments from "./PendingPayments";
import PaidInvoices from "./PaidInvoices";
import AccountPayableDashboard from "./AccountPayableDashboard";

const ExpensePayablePage = () => {
  const [activeTab, setActiveTab] = useState(
    localStorage.getItem("activeTab") || "Dashboard"
  );

  const tabContainerRef = useRef(null);

  const scrollTabs = (direction) => {
    if (tabContainerRef.current) {
      const scrollAmount = direction === "next" ? 150 : -150;
      tabContainerRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const tabs = [
    "Dashboard",
    "Invoice Processing",
    "Invoice Verification",
    "Pending Payments",
    "Paid Invoices",
  ];

  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);

    return () => {
      localStorage.removeItem("activeTab");
    };
  }, [activeTab]);

  return (
    <div className="">
      <div className="w-full bg-gray-800 ">
        <div className="text-base flex gap-10 py-3 px-2 border-b-2 border-gray-600 font-bold text-[#aaa]">
          <div className="flex items-center gap-2">
            <h1 className="mb-3 font-bold">Accounts Payable (Expense)</h1>
          </div>
        </div>

        <section className="pt-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollTabs("prev")}
              className="py-2 px-4 bg-gray-700 rounded"
            >
              <MdOutlineSkipPrevious />
            </button>
            <div
              ref={tabContainerRef}
              className="flex gap-4 overflow-x-auto scrollbar-thin scrollbar-thumb-amber-500 scrollbar-track-gray-200"
            >
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-2 px-4 rounded whitespace-nowrap ${
                    activeTab === tab
                      ? "bg-gray-700 text-white"
                      : "text-gray-400"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              onClick={() => scrollTabs("next")}
              className="py-2 px-4 bg-gray-700 rounded"
            >
              <MdOutlineSkipNext />
            </button>
          </div>
        </section>
      </div>
      {activeTab === "Invoice Processing" && <InvoiceProcessing />}
      {activeTab === "Invoice Verification" && <InvoiceVerification />}
      {activeTab === "Pending Payments" && <PendingPayments />}
      {activeTab === "Paid Invoices" && <PaidInvoices />}
      {activeTab === "Dashboard" && <AccountPayableDashboard />}
    </div>
  );
};

export default ExpensePayablePage;
