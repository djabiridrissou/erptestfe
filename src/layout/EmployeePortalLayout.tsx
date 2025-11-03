import { Outlet } from "react-router-dom";
import { Layout } from "antd";
import HeaderEP from "../components/EmployeePortal/HeaderEP";
import { useEffect, useState } from "react";
import CustomModal from "../utils/CustomModal";
import ChangePassword from "../employee_portal_pages/ChangePassword";
import { cn } from "@/employee_portal_pages/lib/utils";
import MobileNavigation from "@/employee_portal_pages/components/layout/MobileNavigation";
import Header from "@/employee_portal_pages/components/layout/Header";
import Sidebar from "@/employee_portal_pages/components/layout/Sidebar";

const EmployeePortalLayout = () => {
  const [changPsd, setChangePsd] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [sidebarOpen]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <>
      {/* <HeaderEP changPsd={changPsd} setChangePsd={setChangePsd} /> */}

      <Header setChangePsd={setChangePsd} toggleSidebar={toggleSidebar} />

      {/* {changPsd && (
        <CustomModal
          open={changPsd}
          setOpen={setChangePsd}
          Component={ChangePassword}
          // refetch={refetch}
        />
      )}
      <div className="w-full">
        <Layout className="bg-gray-50 content flex flex-col min-h-screen">
          <HeaderEP changPsd={changPsd} setChangePsd={setChangePsd} />
          <div className="flex-1">
            <Outlet />
          </div>
          <footer className="text-[11px]">
            © 2024, Calculus Solutions Limited
          </footer>
        </Layout>
      </div> */}

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          className={cn("lg:block", sidebarOpen ? "block" : "hidden")}
          sidebarOpen={sidebarOpen}
        />

        <div
          className={`flex-1 pt-[60px]  min-h-screen  overflow-x-hidden  transition-all duration-300 ml-2 ${
            sidebarOpen ? "!ml-[256px]" : "!ml-0"
          }`}
        >
          <Layout className="wrapper bg-[#F5F5F5] text-primary-black flex flex-col h-full relative pb-4">
            {/* Content here */}
            <Outlet />
            <footer
              className={`absolute bottom-3 pl-2 text-xs dark:text-white transition-all duration-300`}
            >
              {/* © 2024, Calculus Solutions Limited{" "} */}
            </footer>

            <div className="football-overlay"></div>
          </Layout>
        </div>
      </div>
      <MobileNavigation />
    </>
  );
};

export default EmployeePortalLayout;
