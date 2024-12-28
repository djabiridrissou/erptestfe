import { Layout } from "antd";
import { Menu } from "antd";
const { Sider } = Layout;
import {
  FaCalendarAlt,
  FaFileInvoiceDollar,
  FaShoppingCart,
  FaUserFriends,
} from "react-icons/fa";
import { IoMdSettings, IoMdHome, IoMdCalculator } from "react-icons/io";
import { GiHumanTarget } from "react-icons/gi";
import { IoDocumentTextSharp } from "react-icons/io5";
import { FaSyncAlt } from "react-icons/fa";
import { TbReport, TbSettingsBolt } from "react-icons/tb";
import { AiFillBank } from "react-icons/ai";
import { FaLandmarkFlag, FaMoneyBillTransfer } from "react-icons/fa6";
import {
  MdAccountBalance,
  MdAssessment,
  MdOutlineInventory,
} from "react-icons/md";
import { TfiEmail } from "react-icons/tfi";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { useAllTimelineMessagesQuery } from "../redux/features/finance/projects";

const Sidebar = ({ sidebarOpen, setSidebarOpen }: any) => {
  const { data: inboxData } = useAllTimelineMessagesQuery({
    category: "inbox",
    page: 1,
    limit: 1,
  });

  const { privileges } = useSelector((state: RootState) => state.auth);

  const [openKeys, setOpenKeys] = useState([]);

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
  const hasFinalReportAccess = privileges?.includes("FINAL_REPORTS_ACCESS");
  const hasPayrollProcessingAccess = privileges?.includes(
    "PAYROLL_PROCESSING_ACCESS"
  );
  const hasInventoryAccess = privileges?.includes("INVENTORY_ACCESS");
  const userAdmin = privileges?.includes("USERS_ADMINISTRATION");
  const hasBackupAccess = privileges?.includes("BACKUP_ACCESS");

  return (
    <Layout
      className={`fixed top-[60px] left-0 bottom-0 z-50 bg-[#ffffff] shadow-xl transition-all duration-500 ${
        !sidebarOpen && "w-0"
      }`}
    >
      <Sider
        theme="dark"
        width={230}
        collapsedWidth={56}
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
          items={[
            // Dashboard
            {
              key: "dashboard",
              icon: <IoMdHome size={17} />,
              label: <Link to="/">Dashboard</Link>,
              className: "!text-base !text-white !font-medium",
            },

            // Human Resource Management
            {
              key: "hr",
              icon: <GiHumanTarget size={17} />,
              label: "HR MGT",
              children: [
                // Sections
                {
                  key: "sections",
                  icon: <FaLandmarkFlag size={17} />,
                  label: "Sections",
                  children: [
                    {
                      key: "entities",
                      label: <Link to="/entities">Entities</Link>,
                    },
                    // {
                    //   key: "departments",
                    //   label: <Link to="/departments">Departments</Link>,
                    // },
                    // {
                    //   key: "units",
                    //   label: <Link to="/units">Units</Link>,
                    // },
                    {
                      key: "ranks",
                      label: <Link to="/ranks">Ranks</Link>,
                    },
                  ],
                },

                // Banks
                {
                  key: "banks",
                  icon: <AiFillBank size={17} />,
                  label: "Banks",
                  children: [
                    {
                      key: "bank-list",
                      label: <Link to="/banks">Bank List</Link>,
                    },
                    {
                      key: "branches",
                      label: <Link to="/branches">Bank Branches</Link>,
                    },
                  ],
                },

                // Employees
                {
                  key: "employees",
                  icon: <FaUserFriends size={17} />,
                  label: "Employees",
                  children: [
                    {
                      key: "create",
                      label: <Link to="/create-employee">Create</Link>,
                    },
                    {
                      key: "employee-list",
                      label: <Link to="/employees">List</Link>,
                    },
                    {
                      key: "employee-status",
                      label: (
                        <Link to="/employee-status" title="Employees Status">
                          Status
                        </Link>
                      ),
                    },
                    {
                      key: "financial-details",
                      label: (
                        <Link to="/financial-details" title="Financial Details">
                          Financial Details
                        </Link>
                      ),
                    },
                  ],
                },

                // Leave
                {
                  key: "leaves",
                  icon: <FaCalendarAlt size={17} />,
                  label: "Leave",
                  children: [
                    {
                      key: "pending-leaves",
                      label: <Link to="/pending-leaves">Pending</Link>,
                    },
                    {
                      key: "approved-leaves",
                      label: <Link to="/approved-leaves">Approved</Link>,
                    },
                    {
                      key: "set-leaves-days",
                      label: <Link to="/rejected-leaves">Rejected</Link>,
                    },
                  ],
                },

                {
                  key: "hr-config",
                  label: <Link to="/hr-config">Configuration</Link>,
                },
              ],

              className: `${!hasHRAccess && "hidden"}`,
            },

            // Payroll
            {
              key: "payroll",
              icon: <FaMoneyBillTransfer size={17} />,
              label: "Payroll",
              children: [
                // Configuration
                {
                  key: "configurations",
                  icon: <TbSettingsBolt size={17} />,
                  label: "Configs",
                  children: [
                    {
                      key: "pm-elements",
                      label: (
                        <Link to="/payroll-monetary" title="PM Elements">
                          PM Elements
                        </Link>
                      ),
                    },
                    {
                      key: "tax",
                      label: (
                        <Link to="/tax" title="Tax">
                          Tax
                        </Link>
                      ),
                    },
                    {
                      key: "SSNIT/Other",
                      label: (
                        <Link to="/ssnit" title="SSNIT/Other">
                          SSNIT/Other
                        </Link>
                      ),
                    },
                    {
                      key: "overtime-config",
                      label: (
                        <Link to="/overtime-config" title="Overtime">
                          Overtime
                        </Link>
                      ),
                    },
                  ],
                },

                // Payroll Processing
                {
                  key: "payroll-processing",
                  icon: <FaSyncAlt size={17} />,
                  label: "Processing",
                  children: [
                    {
                      key: "attendants",
                      label: <Link to="/attendants">Attendance</Link>,
                    },
                    {
                      key: "outstanding-leave-pay",
                      label: (
                        <Link to="/outstanding-leave-pay">
                          Leave Encashment{" "}
                        </Link>
                      ),
                    },

                    {
                      key: "overtime",
                      label: <Link to="/pending-overtime">Overtime Mgt</Link>,
                    },
                    {
                      key: "payroll-run",
                      label: <Link to="/payroll-run">Payroll Run</Link>,
                    },
                    {
                      key: "payroll-test-run",
                      label: (
                        <Link to="/payroll-test-run">Payroll Test Run</Link>
                      ),
                    },
                  ],
                  // className: `${!hasPayrollProcessingAccess && "hidden"}`,
                },

                // Payroll Reports
                {
                  key: "reports",
                  icon: <IoDocumentTextSharp size={17} />,
                  label: "Reports",
                  children: [
                    {
                      key: "summary-pay-report",
                      label: <Link to="/summary-pay-report">Summary Pay</Link>,
                    },
                    {
                      key: "bank-report",
                      label: <Link to="/bank-report">Bank Report</Link>,
                    },
                    {
                      key: "tax-report",
                      label: <Link to="/tax-report">Tax Report</Link>,
                    },
                    {
                      key: "payslip-report",
                      label: <Link to="/payslip-report">Payslip Report</Link>,
                    },
                    {
                      key: "summary-report",
                      label: (
                        <Link to="/summary-report" title="Summary Report">
                          Summary Report
                        </Link>
                      ),
                    },
                    // SSNIT Reports
                    {
                      key: "ssnit-report-tier1",
                      label: <Link to="/ssnit-tier1-report">Tier 1</Link>,
                    },
                    {
                      key: "ssnit-report-tier2",
                      label: <Link to="/ssnit-tier2-report">Tier 2</Link>,
                    },
                    {
                      key: "ssnit-report-tier3",
                      label: <Link to="/ssnit-tier3-report">Tier 3</Link>,
                    },
                  ],
                  className: `${!hasFinalReportAccess && "hidden"}`,
                },
              ],
              className: `${!hasPayrollAccess && "hidden"}`,
            },

            // Project Management
            {
              key: "project-mgt",
              icon: <MdOutlineInventory size={17} />,
              label: "Projects",
              children: [
                {
                  key: "all",
                  label: <Link to="/project/all">List</Link>,
                },
                // {
                //   key: "allocation",
                //   label: (
                //     <Link to="/resource-allocation" title="Resource Allocation">
                //       Resource Allocation
                //     </Link>
                //   ),
                // },
                // {
                //   key: "Budgeting",
                //   label: <Link to="/budgeting">Budgeting</Link>,
                // },
                // {
                //   key: "/project-reports",
                //   label: <Link to="/project-reports">Reports</Link>,
                // },
              ],
              className: "hiddens",
            },

            // Inventory
            {
              key: "inventory",
              icon: <MdOutlineInventory size={17} />,
              label: <Link to="/inventory">Inventory</Link>,
              className: "!text-base !text-white !font-medium",
            },

            {
              key: "procure-to-pay",
              icon: <FaShoppingCart size={17} />,
              label: "Procure-to-Pay",
              children: [
                //Purchase
                {
                  key: "p2p-dashboard",
                  label: <Link to="/procure-to-pay">Dashboard</Link>,
                },
                {
                  key: "p2p-request",
                  label: (
                    <Link to="/procure-to-pay/purchase-requests">
                      Purcahse Requests
                    </Link>
                  ),
                },
                {
                  key: "p2p-procure",
                  label: (
                    <Link to="/procure-to-pay/purchase-orders">
                      Purchase Orders
                    </Link>
                  ),
                },
                // {
                //   key: "p2p-receive",
                //   label: <Link to="/procure-to-pay/receive">Receive</Link>,
                // },

                //Spend
                // {
                //   key: "p2p-payment",
                //   label: (
                //     <Link to="/procure-to-pay/payment-voucher">
                //       Payment Voucher
                //     </Link>
                //   ),
                // },

                // {
                //   key: "p2p-accounts-payable",
                //   label: <Link to="/accounts-payable">Accounts Payable</Link>,
                // },
              ],
              className: `${
                import.meta.env.VITE_NODE_ENV !== "development" && "hidden"
              }`,
            },

            //Budget
            {
              key: "budgeting",
              icon: <IoMdCalculator size={17} />,
              label: "Budgeting",
              children: [
                {
                  key: "/]budget-cycles",
                  label: <Link to="/budget/budget-cycles">Budget Cycles</Link>,
                },
                {
                  key: "budget-estimates",
                  label: <Link to="/general-ledger">Budget Estimates</Link>,
                },
                {
                  key: "approve-budgets",
                  label: <Link to="/approve-budgets">Approve Budgets</Link>,
                },
                {
                  key: "budget-commitments",
                  label: (
                    <Link to="/budget-commitment">Budget Commitments</Link>
                  ),
                },
                {
                  key: "modify-budgets",
                  label: <Link to="/modify-budgets">Modify Budget</Link>,
                },
                {
                  key: "close-budgets",
                  label: <Link to="/close-budgets">Close Budget</Link>,
                },
                {
                  key: "budget-reports",
                  icon: <IoDocumentTextSharp size={17} />,
                  label: "Reports",
                  children: [
                    {
                      key: "summary-budget-reports",
                      label: (
                        <Link to="/summary-budget-reports" title="Detailed">
                          Detailed
                        </Link>
                      ),
                    },
                    {
                      key: "detailed-budget-reports",
                      label: (
                        <Link to="/detailed-budget-reports" title="Summary">
                          Summary
                        </Link>
                      ),
                    },
                  ],
                  className: `${!hasFinalReportAccess && "hidden"}`,
                },
              ],
              // className: `${
              //   import.meta.env.VITE_NODE_ENV !== "development" && "hidden"
              // }`,

              className: "hidden",
            },

            //finance and accounting module
            {
              key: "finance",
              icon: <FaFileInvoiceDollar size={17} />,
              label: "Finance",
              children: [
                {
                  key: "chart-of-accounts",
                  label: <Link to="/chart-of-accounts">Chart of Accounts</Link>,
                },
                {
                  key: "accounts-payable",
                  label: <Link to="/accounts-payable">Accounts Payable</Link>,
                },
                {
                  key: "general-ledger",
                  label: <Link to="/general-ledger">General Ledger</Link>,
                  className:"!hidden"
                },
                // {
                //   key: "accounts-receivable",
                //   label: (
                //     <Link to="/accounts-receivable">Accounts Receivable</Link>
                //   ),
                // },
                {
                  key: "financial-reports",
                  label: (
                    <Link to="/financial-reports">Financial Reporting</Link>
                  ),
                  className:"!hidden"
                },
              ],
              className: `${
                import.meta.env.VITE_NODE_ENV !== "development" && "hidden"
              }`,
            },

            // Settings
            {
              key: "settings",
              icon: <IoMdSettings size={17} />,
              label: "Settings",
              children: [
                userAdmin && {
                  key: "users",
                  label: <Link to="/users">Users</Link>,
                },
                hasBackupAccess && {
                  key: "backup",
                  label: <Link to="/backup-restore">Backup & Restore</Link>,
                },
              ],
            },

            // Logs
            {
              key: "change-log",
              icon: <TbReport size={17} />,
              label: <Link to="/change-log">Changes Log</Link>,
              className: "!text-base !text-white !font-medium",
            },

            // // Messages
            // {
            //   key: "messages",
            //   icon: <TfiEmail size={17} />,
            //   label: (
            //     <div className="relative">
            //       <Link to="/messages">Messages</Link>
            //       <span className="absolute text-[12px] bg-red-600 text-white top-0  left-20 w-5 h-5 rounded-full flex items-center justify-center">
            //         {inboxData?.unreadMessagesCount || 0}
            //       </span>
            //     </div>
            //   ),
            //   className: "!text-base !text-white !font-medium hidden",
            // },
          ]}
        />
      </Sider>
    </Layout>
  );
};

export default Sidebar;
