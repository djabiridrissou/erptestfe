import { Outlet } from "react-router-dom";
import { Layout } from "antd";
import HeaderEP from "../components/EmployeePortal/HeaderEP";
import { useState } from "react";
import CustomModal from "../utils/CustomModal";
import ChangePassword from "../employee_portal_pages/ChangePassword";

const EmployeePortalLayout = () => {
  const [changPsd, setChangePsd] = useState(false);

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
      </div>
    </>
  );
};

export default EmployeePortalLayout;
