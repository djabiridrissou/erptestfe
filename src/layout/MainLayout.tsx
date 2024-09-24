import { Outlet, useNavigate } from "react-router-dom";
import { Layout } from "antd";
import Sidebar from "../components/Sidebar";
import { useState } from "react";
import Headers from "../components/Header";
import { useDarkMode } from "../context/DarkModeProvider";

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const { isDarkMode, setIsDarkMode } = useDarkMode();

  return (
    <div>
      <Headers
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
      />
      <div
        className={`flex w-full ${
          isDarkMode ? "bg-[#0B2230]" : "bg-white"
        } transition-colors duration-500 min-h-[97vh]`}
      >
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div
          className={`flex-1 pt-[69px]  min-h-screen  overflow-x-hidden  transition-all duration-300 ${
            sidebarOpen ? "ml-64" : "ml-0"
          }`}
        >
          <Layout className="wrapper bg-[#F5F5F5] text-primary-black flex flex-col h-full relative pb-4">
            {/* Content here */}
            <Outlet />
            <footer
              className={`absolute bottom-3 pl-2 text-xs dark:text-white transition-all duration-300`}
            >
              © 2024, Calculus Solutions Limited{" "}
            </footer>

            <div className="football-overlay"></div>
          </Layout>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
