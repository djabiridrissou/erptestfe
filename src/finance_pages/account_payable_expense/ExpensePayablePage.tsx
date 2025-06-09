import { useEffect, useRef, useState } from "react";
import { MdOutlineSkipNext, MdOutlineSkipPrevious } from "react-icons/md";
import InvoiceProcessing from "./InvoiceProcessing";
import InvoiceVerification from "./InvoiceVerification";
import PendingPayments from "./PendingPayments";
import PaidInvoices from "./PaidInvoices";
import AccountPayableDashboard from "./AccountPayableDashboard";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";

const ExpensePayablePage = () => {
  const { privileges } = useSelector((state: RootState) => state.auth);

  const hasProcessingAccess = privileges?.includes(
    "FINANCE_INVOICE_PROCESSING"
  );
  const hasVerificationAccess = privileges?.includes(
    "FINANCE_INVOICE_VERIFICATION"
  );
  const hasPaymentAccess = privileges?.includes("FINANCE_INVOICE_PAYMENT");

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
      <div className="w-full bg-[#660013] ">
        <div className="text-base flex gap-10 py-3 px-2 border-b-2 border-gray-600 text-white font-extrabold">
          <div className="flex items-center gap-2">
            <h1 className="mb-3  uppercase">Accounts Payable (Expense)</h1>
          </div>
        </div>

        <section className="pt-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollTabs("prev")}
              className="py-2 px-4 bg-[#B00020] rounded text-white font-extrabold"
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
                      ? "bg-[#D32F2F] text-white font-bold"
                      : "text-[#f5f5f5] hover:bg-[#7F0014] transition duration-300"
                  }`}
                  hidden={
                    (tab == "Invoice Processing" && !hasProcessingAccess) ||
                    (tab == "Invoice Verification" && !hasVerificationAccess) ||
                    (tab == "Pending Payments" && !hasPaymentAccess) ||
                    (tab == "Paid Invoices" && !hasPaymentAccess)
                  }
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              onClick={() => scrollTabs("next")}
              className="py-2 px-4 bg-[#B00020] rounded text-white font-extrabold"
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
