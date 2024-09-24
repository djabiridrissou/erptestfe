import { Layout } from "antd";
import { Menu } from "antd";
const { Sider } = Layout;
import { FaCalendarAlt, FaUserFriends } from "react-icons/fa";
import { IoMdSettings, IoMdHome } from "react-icons/io";
import { GiHumanTarget } from "react-icons/gi";
import { IoDocumentTextSharp } from "react-icons/io5";
import { FaSyncAlt } from "react-icons/fa";
import { TbReport, TbSettingsBolt } from "react-icons/tb";
import { AiFillBank } from "react-icons/ai";
import { FaLandmarkFlag, FaMoneyBillTransfer } from "react-icons/fa6";
import { MdOutlineInventory } from "react-icons/md";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

const Sidebar = ({ sidebarOpen, setSidebarOpen }: any) => {
  const { privileges } = useSelector((state: RootState) => state.auth);

  const [openKeys, setOpenKeys] = useState([]);

  //close the previous when opened sub menus reach a limit
  // const handleOpenChange = (keys: any) => {
  //   setOpenKeys(keys.slice(-3)); // Keep only the last opened submenu key
  // };

  //close the previous and to open another
  // const handleOpenChange = (keys: any) => {
  //   setOpenKeys(keys.length ? [keys[keys.length - 1]] : []);
  // };

  const handleOpenChange = (keys: string[]) => {
    const latestOpenKey = keys.find((key) => openKeys.indexOf(key) === -1);
    if (latestOpenKey) {
      setOpenKeys([
        ...keys.filter((key) => key !== latestOpenKey),
        latestOpenKey,
      ]);
    } else {
      setOpenKeys(keys);
    }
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
  const userAdmin = privileges?.includes("USERS_ADMINISTRATION");

  return (
    <Layout
      className={`fixed top-[60px] left-0 bottom-0 z-50 bg-[#ffffff] shadow-xl transition-all duration-500 ${
        !sidebarOpen && "w-0"
      }`}
    >
      <Sider
        theme="dark"
        width={256}
        collapsedWidth={0}
        collapsed={!sidebarOpen}
        trigger={null}
        className="custom-sider h-screen overflow-hidden transition-all duration-500 !bg-[#0B2230] shadow-custom"
        style={{
          position: "fixed",
          height: "100vh",
        }}
      >
        <Menu
          theme="dark"
          mode="inline"
          className="sidebar flex flex-col mt-2 !bg-[#0B2230]"
          openKeys={openKeys}
          onOpenChange={handleOpenChange}
          style={{
            backgroundColor: "#0B2230",
          }}
        >
          {/* Dashboard */}
          <Menu.Item
            key="dashboard"
            icon={<IoMdHome size={17} />}
            className="!text-base !text-white !font-medium"
          >
            <Link to={"/"}>Dashboard</Link>
          </Menu.Item>

          {/*======== Human Resource Management============= */}
          <Menu.SubMenu
            key="hr"
            icon={<GiHumanTarget size={17} />}
            title="HR MGT"
            className={`${!hasHRAccess && "hidden"}`}
          >
            {/* sections */}
            <Menu.SubMenu
              key="sections"
              icon={<FaLandmarkFlag size={17} />}
              title="Sections"
            >
              <Menu.Item key="entities">
                <Link to={"/entities"}>Entities</Link>
              </Menu.Item>
              {/* <Menu.Item key="department">
                <Link to={"/departments"}>Departments</Link>
              </Menu.Item>
              <Menu.Item key="units">
                <Link to={"/units"}>Units</Link>
              </Menu.Item> */}
              <Menu.Item key="ranks">
                <Link to={"/ranks"}>Ranks</Link>
              </Menu.Item>
            </Menu.SubMenu>

            {/* banks */}
            <Menu.SubMenu
              key="banks"
              icon={<AiFillBank size={17} />}
              title="Banks"
            >
              <Menu.Item key="bank-list">
                <Link to={"/banks"}>Bank List</Link>
              </Menu.Item>
              <Menu.Item key="branches">
                <Link to={"/branches"}>Bank Branches</Link>
              </Menu.Item>
            </Menu.SubMenu>

            {/* Employees */}
            <Menu.SubMenu
              key="employees"
              icon={<FaUserFriends size={17} />}
              title="Employees"
            >
              <Menu.Item key="create">
                <Link to={"/create-employee"}>Create</Link>
              </Menu.Item>
              <Menu.Item key="employee-list">
                <Link to={"/employees"}>List</Link>
              </Menu.Item>
              <Menu.Item key="employee-status">
                <Link to={"/employee-status"} title="Employees Status">
                  Status
                </Link>
              </Menu.Item>
              <Menu.Item key="financial-details">
                <Link to={"/financial-details"} title="Financial Details">
                  Financial Details
                </Link>
              </Menu.Item>

              {/* <Menu.Item key="details">
              <Link to={"/"}>Financial Details</Link>
            </Menu.Item> */}
            </Menu.SubMenu>

            <Menu.SubMenu
              key="leaves"
              icon={<FaCalendarAlt size={17} />}
              title="Leave"
            >
              <Menu.Item key="pending-leaves">
                <Link to={"/pending-leaves"}>Pending</Link>
              </Menu.Item>
              <Menu.Item key="approved-leaves">
                <Link to={"/approved-leaves"}>Approved</Link>
              </Menu.Item>
              <Menu.Item key="rejected-leaves">
                <Link to={"/rejected-leaves"}>Rejected</Link>
              </Menu.Item>
            </Menu.SubMenu>
          </Menu.SubMenu>

          {/* ============Payroll================ */}
          <Menu.SubMenu
            key="payroll"
            icon={<FaMoneyBillTransfer size={17} />}
            title="Payroll"
            className={`${!hasPayrollAccess && "hidden"}`}
          >
            {/* Configuration */}
            <Menu.SubMenu
              key="configurations"
              icon={<TbSettingsBolt size={17} />}
              title="Configs"
            >
              <Menu.Item key="pm-elements">
                <Link to={"/payroll-monetary"} title="PM Elements">
                  PM Elements
                </Link>
              </Menu.Item>
              <Menu.Item key="tax">
                <Link to={"/tax"} title="Tax">
                  Tax
                </Link>
              </Menu.Item>
              <Menu.Item key="SSNIT/Other">
                <Link to={"/ssnit"} title="SSNIT/Other">
                  SSNIT/Other
                </Link>
              </Menu.Item>
              <Menu.Item key="overtime-config">
                <Link to={"/overtime-config"} title="Overtime">
                  Overtime
                </Link>
              </Menu.Item>
              {/* <Menu.Item key="ranks-increments">
                <Link to={"/rank-increments"} title="Rank Increments">
                  Ranks Increments
                </Link>
              </Menu.Item> */}
              {/* <Menu.Item key="payslip">
                <Link to={"/email-body"} title="Payslip Email Body">
                  Payslip Email Body
                </Link>
              </Menu.Item> */}
              {/* <Menu.Item key="employee-status">
                <Link to={"/employee-status"} title="Employees Status">
                  Employees Status
                </Link>
              </Menu.Item> */}
            </Menu.SubMenu>

            {/* Payroll Processing */}
            <Menu.SubMenu
              key="payroll-processing"
              icon={<FaSyncAlt size={17} />}
              title="Processing"
            >
              <Menu.Item key="attendants">
                <Link to={"/attendants"}>Attendance</Link>
              </Menu.Item>
              <Menu.Item key="overtime">
                <Link to={"/pending-overtime"}>Overtime Mgt</Link>
              </Menu.Item>
              <Menu.Item key="payroll-run">
                <Link to={"/payroll-run"}>Payroll Run</Link>
              </Menu.Item>
              <Menu.Item key="payroll-test-run">
                <Link to={"/payroll-test-run"}>Payroll Test Run</Link>
              </Menu.Item>
            </Menu.SubMenu>

            {/* Payroll Reports */}
            <Menu.SubMenu
              key="reports"
              icon={<IoDocumentTextSharp size={17} />}
              title="Reports"
            >
              <Menu.Item key="summary-pay-report">
                <Link to={"/summary-pay-report"}>Summary Pay</Link>
              </Menu.Item>
              <Menu.Item key="bank-report">
                <Link to={"/bank-report"}>Bank Report</Link>
              </Menu.Item>
              <Menu.Item key="tax-report">
                <Link to={"/tax-report"}>Tax Report</Link>
              </Menu.Item>
              <Menu.Item key="payslip-report">
                <Link to={"/payslip-report"}>Payslip Report</Link>
              </Menu.Item>
              <Menu.Item key="summary-report">
                <Link to={"/summary-report"} title="Summary Report">
                  Summary Report
                </Link>
              </Menu.Item>
              {/* SSNIT REPORTS */}

              <Menu.Item key="ssnit-report-tier1">
                <Link to={"/ssnit-tier1-report"}>Tier 1</Link>
              </Menu.Item>
              <Menu.Item key="ssnit-report-tier2">
                <Link to={"/ssnit-tier2-report"}>Tier 2</Link>
              </Menu.Item>
              <Menu.Item key="ssnit-report-tier3">
                <Link to={"/ssnit-tier3-report"}>Tier 3</Link>
              </Menu.Item>
            </Menu.SubMenu>
          </Menu.SubMenu>

          {/*======== Inventory ============= */}
          <Menu.SubMenu
            key="inventory"
            icon={<MdOutlineInventory size={17} />}
            title="Inventory"
            className={`${!hasInventoryAccess && "hidden"}`}
          >
            <Menu.Item key="categories">
              <Link to={"/categories"}>Categories</Link>
            </Menu.Item>
            <Menu.Item key="products">
              <Link to={"/products"}>Products</Link>
            </Menu.Item>
            <Menu.Item key="suppliers">
              <Link to={"/suppliers"}>Suppliers</Link>
            </Menu.Item>
            <Menu.Item key="orders">
              <Link to={"/orders"}>Orders</Link>
            </Menu.Item>
            <Menu.Item key="/inventory-reports">
              <Link to={"/inventory-reports"}>Reports</Link>
            </Menu.Item>
          </Menu.SubMenu>

          {/*======== Project management ============= */}
          <Menu.SubMenu
            key="project-mgt"
            icon={<MdOutlineInventory size={17} />}
            title="Project Mgt"
            className={`hidden`}
          >
            <Menu.Item key="planning">
              <Link to={"/project-planning"}>Planning</Link>
            </Menu.Item>
            <Menu.Item key="allocation">
              <Link to={"/resource-allocation"} title="Resource Allocation">
                Resource Allocation
              </Link>
            </Menu.Item>
            <Menu.Item key="Budgeting">
              <Link to={"/budgeting"}>Budgeting</Link>
            </Menu.Item>
            <Menu.Item key="/project-reports">
              <Link to={"/project-reports"}>Reports</Link>
            </Menu.Item>
          </Menu.SubMenu>

          {/* settings */}
          <Menu.SubMenu
            key="settings"
            icon={<IoMdSettings size={17} />}
            title="Settings"
          >
            {userAdmin && (
              <Menu.Item key="users">
                <Link to={"/users"}>Users</Link>
              </Menu.Item>
            )}
            {/* <Menu.Item key="backup">
              <Link to={"/backup-restore"}>Backup & Restore</Link>
            </Menu.Item> */}
          </Menu.SubMenu>

          {/* logs */}
          <Menu.Item
            key="change-log"
            icon={<TbReport size={17} />}
            className=" !text-base !text-white !font-medium"
          >
            <Link to={"/change-log"}>Changes Log</Link>
          </Menu.Item>
        </Menu>
      </Sider>
    </Layout>
  );
};

export default Sidebar;
