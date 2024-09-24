import { Layout } from "antd";
import { Menu } from "antd";
const { Sider } = Layout;
import { BsArrowLeftShort } from "react-icons/bs";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { FaCalendarAlt } from "react-icons/fa";
import { IoMdHome } from "react-icons/io";

const SidebarEP = ({ sidebarOpen, setSidebarOpen }: any) => {
  const { privileges } = useSelector((state: RootState) => state.auth);

  const [openKeys, setOpenKeys] = useState([]);

  const handleOpenChange = (keys: any) => {
    setOpenKeys(keys.slice(-3)); // Keep only the last opened submenu key
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setSidebarOpen(false);
      }
    };

    // Listen for resize events
    window.addEventListener("resize", handleResize);

    // Clean up the event listener on component unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [sidebarOpen]);

  //assign privileges
  const hasHRAccess = privileges?.includes("HR_ACCESS");
  const hasPayrollAccess = privileges?.includes("PAYROLL_ACCESS");
  const hasInventoryAccess = privileges?.includes("INVENTORY_ACCESS");

  return (
    <Layout
      className={`fixed top-0 left-0 bottom-0 z-50 bg-[#ffffff] h-screen shadow-xl  transition duration-500`}
    >
      <BsArrowLeftShort
        className={`bg-gray-900 text-white text-lg rounded-full absolute -right-2 z-20 top-8 border border-white cursor-pointer ${
          !sidebarOpen && "rotate-180"
        }`}
        onClick={() => setSidebarOpen(!sidebarOpen)}
      />
      <Sider
        collapsed={!sidebarOpen}
        collapsible
        trigger={null}
        className="custom-sider"
      >
        <div className="flex items-center mt-4 justify-center">
          <img
            src="/images/jodi-logo-no-bg.png"
            className="w-[50%] h-[35px]"
            alt=""
          />
        </div>

        <Menu
          theme="dark"
          mode="inline"
          className="sidebar  flex flex-col gap-2"
          openKeys={openKeys}
          onOpenChange={handleOpenChange}
        >
          {/* Dashboard */}
          <Menu.Item key="dashboard" icon={<IoMdHome size={17} />}>
            <Link to={"/employee-portal"}>Home</Link>
          </Menu.Item>

          {/* leave */}
          <Menu.Item key="leave" icon={<FaCalendarAlt size={17} />}>
            <Link to={"/employee-portal/leave-history"}>Leave</Link>
          </Menu.Item>
        </Menu>
      </Sider>
    </Layout>
  );
};

export default SidebarEP;
