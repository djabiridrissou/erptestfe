import { useEffect, useRef, useState } from "react";
import { MdOutlineSkipNext, MdOutlineSkipPrevious } from "react-icons/md";
import Stock from "./stock/Stock";
import AllSuppliers from "./suppliers/AllSuppliers";
import StockIssuance from "./issuance/StockIssuance";
import StockReceiving from "./receiving/StockReceiving";
import Procuments from "./purchase_orders/Procuments";
import AllRequistions from "./requisitions/AllRequistions";
import StockReturns from "./stock_returns/StockReturns";
import StockDashboard from "./StockDashboard";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import Reports from "./reports/Reports";


const InventoryModule = () => {
  const tabContainerRef = useRef(null);

  const { privileges } = useSelector((state: RootState) => state.auth);

  const hasStockAccess = privileges?.includes("INVENTORY_STOCK");
  const hasReceivingAccess = privileges?.includes(
    "INVENTORY_RECEIVING_HISTORY"
  );
  const hasIssuanceAccess = privileges?.includes("INVENTORY_ISSUANCE_HISTORY");
  const hasStockReturnAccess = privileges?.includes("INVENTORY_STOCK_RETURN");
  const hasRequistionAccess = privileges?.includes("INVENTORY_REQUISITION");
  const hasSupplierAccess = privileges?.includes("INVENTORY_SUPPLIER");
  const hasReportAccess = privileges?.includes("INVENTORY_REPORT");

  const [activeTab, setActiveTab] = useState(
    localStorage.getItem("activeTab") || "Dashboard"
  );

  const tabs = [
    "Dashboard",
    "Stock",
    "Issuance History",
    "Stock Returns",
    "Receiving History",
    "Requisitions",
    // "Purchase Orders",
    "Suppliers",
    "Reports",
  ];

  const scrollTabs = (direction) => {
    if (tabContainerRef.current) {
      const scrollAmount = direction === "next" ? 150 : -150;
      tabContainerRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);

    return () => {
      localStorage.removeItem("activeTab");
    };
  }, [activeTab]);

  return (
    <>
      <div className="w-full bg-gray-800 ">
        <div className="flex gap-10 py-4 px-2 border-b-2 border-gray-600 font-medium text-[#aaa]">
          <div className="flex text-base gap-2 uppercase">Inventory Module</div>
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
                  hidden={
                    (tab == "Stock" && !hasStockAccess) ||
                    (tab == "Issuance History" && !hasIssuanceAccess) ||
                    (tab == "Stock Returns" && !hasStockReturnAccess) ||
                    (tab == "Receiving History" && !hasReceivingAccess) ||
                    (tab == "Requisitions" && !hasRequistionAccess) ||
                    (tab == "Suppliers" && !hasSupplierAccess) ||
                    (tab == "Reports" && !hasReportAccess)
                  }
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

      {activeTab === "Dashboard" && <StockDashboard />}
      {activeTab === "Stock" && <Stock />}
      {activeTab === "Suppliers" && <AllSuppliers />}
      {activeTab === "Issuance History" && <StockIssuance />}
      {activeTab === "Stock Returns" && <StockReturns />}
      {activeTab === "Receiving History" && <StockReceiving />}
      {activeTab === "Purchase Orders" && <Procuments />}
      {activeTab === "Requisitions" && <AllRequistions />}
      {activeTab === "Reports" && <Reports />}

      
    </>
  );
};

export default InventoryModule;
