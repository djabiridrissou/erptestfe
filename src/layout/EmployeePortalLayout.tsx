import { Outlet } from "react-router-dom";
import { Layout } from "antd";
import HeaderEP from "../components/EmployeePortal/HeaderEP";

const EmployeePortalLayout = () => {
  return (
    <div className="w-full">
      <Layout className="bg-gray-50 content flex flex-col min-h-screen">
        <HeaderEP />
        <div className="flex-1">
          <Outlet />
        </div>
        <footer className="text-[11px]">
          © 2024, Calculus Solutions Limited
        </footer>
      </Layout>
    </div>
  );
};

export default EmployeePortalLayout;
