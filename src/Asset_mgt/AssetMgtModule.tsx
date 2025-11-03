import { useEffect, useRef, useState } from "react";
import { MdOutlineSkipNext, MdOutlineSkipPrevious } from "react-icons/md";
import AssetRegister from "./AssetRegister";

const AssetMgtModule = () => {
  const tabContainerRef = useRef(null);

  const [activeTab, setActiveTab] = useState(
    localStorage.getItem("activeTab") || "Asset Register"
  );

  const tabs = ["Asset Register"];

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
      <div className="w-full bg-[#660013]">
        <div className="flex gap-10 py-4 px-2 border-b-2 border-gray-600 text-white font-extrabold">
          <div className="flex text-base gap-2 uppercase">Asset Mgt Module</div>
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

      {activeTab === "Asset Register" && <AssetRegister />}
    </>
  );
};

export default AssetMgtModule;
