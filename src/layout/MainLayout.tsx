import { Outlet } from "react-router-dom";
import { Layout } from "antd";
import Sidebar from "../components/Sidebar";
import { useState } from "react";
import Headers from "../components/Header";
import { useDarkMode } from "../context/DarkModeProvider";
import CustomModal from "../utils/CustomModal";
import ChangePassword from "../pages/users/ChangePassword";

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [changPsd, setChangePsd] = useState(false);

  const { isDarkMode, setIsDarkMode } = useDarkMode();

  return (
    <>
      {changPsd && (
        <CustomModal
          open={changPsd}
          setOpen={setChangePsd}
          Component={ChangePassword}
          // refetch={refetch}
        />
      )}
      <Headers
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        changPsd={changPsd}
        setChangePsd={setChangePsd}
      />
      <div
        className={`flex w-full ${
          isDarkMode ? "bg-[#0B2230]" : "bg-white"
        } transition-colors duration-500 min-h-[97vh]`}
      >
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div
          className={`flex-1 pt-[69px]  min-h-screen  overflow-x-hidden  transition-all duration-300 ${
            sidebarOpen ? "ml-[230px]" : "ml-14"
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
    </>
  );
};

export default MainLayout;
