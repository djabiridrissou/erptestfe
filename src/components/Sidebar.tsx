import { Layout } from "antd";
import { Menu } from "antd";
const { Sider } = Layout;
import {
  FaCalendarAlt,
  FaFileInvoiceDollar,
  FaShoppingCart,
  FaUserFriends,
} from "react-icons/fa";
import { IoMdSettings, IoMdHome } from "react-icons/io";
import { GiHumanTarget } from "react-icons/gi";
import { IoDocumentTextSharp } from "react-icons/io5";
import { FaSyncAlt } from "react-icons/fa";
import { TbReport, TbSettingsBolt } from "react-icons/tb";
import { AiFillBank } from "react-icons/ai";
import { FaLandmarkFlag, FaMoneyBillTransfer } from "react-icons/fa6";
import { MdOutlineInventory } from "react-icons/md";
import { TfiEmail } from "react-icons/tfi";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { useAllTimelineMessagesQuery } from "../redux/features/finance/projects";

const Sidebar = ({ sidebarOpen, setSidebarOpen }: any) => {
  // const { data: inboxData } = useAllTimelineMessagesQuery({
  //   category: "inbox",
  //   page: 1,
  //   limit: 1,
  // });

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

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [sidebarOpen]);

  //assign privileges
  const hasHRAccess = privileges?.includes("HR_ACCESS");
  const hasSectionAccess = privileges?.includes("HR_SECTION");
  const hasEntitiesAccess = privileges?.includes("HR_ENTITIES");
  const hasRankAccess = privileges?.includes("HR_RANK");
  const hasBankAccess = privileges?.includes("HR_BANK");
  const hasEmployeeAccess = privileges?.includes("HR_EMPLOYEE");
  const hasLeaveAccess = privileges?.includes("HR_EMPLOYEE");
  const hasHRCongfigAccess = privileges?.includes("HR_CONFIGURATION");

  const hasSettingsAccess = privileges?.includes("SETTINGS_ACCESS");
  const userAdmin = privileges?.includes("SETTINGS_USER_MANAGEMENT");
  const hasBackupAccess = privileges?.includes("SETTINGS_BACKUP_RESTORE");

  const hasPayrollAccess = privileges?.includes("PAYROLL_ACCESS");
  const hasPayrollConfigAccess = privileges?.includes("PAYROLL_CONFIGURATION");
  const hasPayrollProcessingAccess = privileges?.includes("PAYROLL_PROCESSING");
  const hasPayrollTimesheetAccess = privileges?.includes("PAYROLL_TIMESHEET");
  const hasPayrollLeaveAccess = privileges?.includes(
    "PAYROLL_LEAVE_ENCASHMENT"
  );
  const hasPayrollOvertimeAccess = privileges?.includes("PAYROLL_OVERTIME");
  const hasPayrollRunAccess = privileges?.includes("PAYROLL_RUN");
  const hasPayrollTestRunAccess = privileges?.includes("PAYROLL_TEST_RUN");
  const hasPayrollReportAccess = privileges?.includes("PAYROLL_REPORT");

  const hasInventoryAccess = privileges?.includes("INVENTORY_ACCESS");
  const hasProjectAccess = privileges?.includes("PROJECT_ACCESS");

  const hasFinanceAccess = privileges?.includes("FINANCE_ACCESS");
  const hasCOAAccess = privileges?.includes("FINANCE_COA");
  const hasPurchaseAPAccess = privileges?.includes("FINANCE_PURCHASE_PAYABLE");
  const hasExpenseAPAccess = privileges?.includes("FINANCE_EXPENSE_PAYABLE");
  const hasTdsAPAccess = privileges?.includes("FINANCE_TDS_PAYABLE");
  const hasBankCashbookAccess = privileges?.includes("FINANCE_BANK_CASHBOOK");
  const hasRateCardAccess = privileges?.includes("FINANCE_RATE_CARD");

  const hasP2PAccess = privileges?.includes("P2P_ACCESS");
  const hasP2P_PurchaseRequestAccess = privileges?.includes(
    "P2P_PURCHASE_REQUEST"
  );
  const hasP2P_ExpenseRequestsAccess = privileges?.includes(
    "P2P_EXPENSE_REQUEST"
  );

  const hasP2P_ExpenseReceivingAccess = privileges?.includes(
    "P2P_EXPENSE_RECEIVING"
  );


  

  const hasP2P_RFQAccess = privileges?.includes("P2P_RFQ");
  const hasP2P_POAccess = privileges?.includes("P2P_PURCHASE_ORDER");

  const hasP2P_ReportAccess = privileges?.includes("P2P_REPORT");

  const hasAssetAccess = privileges?.includes("ASSET_MANAGEMENT");

  //old background hex #0B2230

  return (
    <Layout
      className={`fixed top-[60px] left-0 bottom-0 z-50 bg-[#ffffff] shadow-xl transition-all duration-500 ${
        !sidebarOpen && "w-0"
      }`}
    >
      <Sider
        theme="light"
        width={230}
        collapsedWidth={56}
        collapsed={!sidebarOpen}
        trigger={null}
        className="custom-sider h-screen overflow-hidden transition-all duration-500 !bg-[#660013] shadow-custom"
        style={{
          position: "fixed",
          height: "100vh",
        }}
      >
        <Menu
          theme="light"
          mode="inline"
          className="sidebar flex flex-col mt-2 !bg-[#660013] "
          openKeys={openKeys}
          onOpenChange={handleOpenChange}
          style={{
            backgroundColor: "#660013",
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
                    hasEntitiesAccess && {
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
                    hasRankAccess && {
                      key: "ranks",
                      label: <Link to="/ranks">Ranks</Link>,
                    },
                  ],
                  className: `${!hasSectionAccess && "!hidden"} `,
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
                  className: `${!hasBankAccess && "!hidden"} `,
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
                  className: `${!hasEmployeeAccess && "!hidden"} `,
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
                  className: `${!hasLeaveAccess && "!hidden"} `,
                },

                {
                  key: "hr-config",
                  label: <Link to="/hr-config">Configuration</Link>,
                  className: `${!hasHRCongfigAccess && "!hidden"} `,
                },
              ],

              className: `${!hasHRAccess && "hidden"}`,
            },

            // Payroll
            {
              key: "payroll",
              icon: <FaMoneyBillTransfer size={17} />,
              label: "PAYROLL",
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
                      key: "tax-relief",
                      label: (
                        <Link to="/tax-relief" title="Tax Relief">
                          Tax Relief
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
                  className: `${!hasPayrollConfigAccess && "hidden"}`,
                },

                // Payroll Processing
                {
                  key: "payroll-processing",
                  icon: <FaSyncAlt size={17} />,
                  label: "Processing",
                  children: [
                    hasPayrollTimesheetAccess && {
                      key: "attendants",
                      label: <Link to="/attendants">Attendance</Link>,
                    },
                    hasPayrollLeaveAccess && {
                      key: "outstanding-leave-pay",
                      label: (
                        <Link to="/outstanding-leave-pay">
                          Leave Encashment{" "}
                        </Link>
                      ),
                    },

                    hasPayrollOvertimeAccess && {
                      key: "overtime",
                      label: <Link to="/pending-overtime">Overtime Mgt</Link>,
                    },
                    hasPayrollRunAccess && {
                      key: "payroll-run",
                      label: <Link to="/payroll-run">Payroll Run</Link>,
                    },
                    hasPayrollTestRunAccess && {
                      key: "payroll-test-run",
                      label: (
                        <Link to="/payroll-test-run">Payroll Test Run</Link>
                      ),
                    },
                  ],
                  className: `${!hasPayrollProcessingAccess && "hidden"}`,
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
                  className: `${!hasPayrollReportAccess && "hidden"}`,
                },
              ],
              className: `${!hasPayrollAccess && "hidden"}`,
            },

            // Project Management
            {
              key: "project-mgt",
              icon: <MdOutlineInventory size={17} />,
              label: "PROJECTS",
              children: [
                {
                  key: "all",
                  label: <Link to="/project/all">List</Link>,
                },
              ],
              className: `${!hasProjectAccess && "!hidden"}`,
            },

            // Inventory
            {
              key: "inventory",
              icon: <MdOutlineInventory size={17} />,
              label: <Link to="/inventory">INVENTORY</Link>,
              className: `!text-base !text-white !font-medium ${
                !hasInventoryAccess && "!hidden"
              }`,
            },

            // Asset Mget
            {
              key: "asset",
              icon: <MdOutlineInventory size={17} />,
              label: <Link to="/assets-mgt">ASSET MGT</Link>,
              className: `!text-base !text-white !font-medium`,
            },

            //P2P
            {
              key: "procure-to-pay",
              icon: <FaShoppingCart size={17} />,
              label: "P-2-P",
              children: [
                //Purchase
                {
                  key: "p2p-dashboard",
                  label: <Link to="/procure-to-pay">Dashboard</Link>,
                  className: "!hidden",
                },
                hasP2P_PurchaseRequestAccess && {
                  key: "p2p-request",
                  label: (
                    <Link to="/procure-to-pay/purchase-requests">
                      Purchase Requests
                    </Link>
                  ),
                },
              

                hasP2P_ExpenseRequestsAccess && {
                  key: "p2p-expense-request",
                  label: (
                    <Link to="/procure-to-pay/expense-requests">
                      Expense Requests
                    </Link>
                  ),
                },

                hasP2P_ExpenseReceivingAccess && {
                  key: "p2p-expense-receiving",
                  label: (
                    <Link to="/procure-to-pay/expense-receiving">
                      Expense Receiving
                    </Link>
                  ),
                },

                hasP2P_RFQAccess && {
                  key: "p2p-rfq",
                  label: (
                    <Link to="/procure-to-pay/request-for-quotations">
                      Request for Quotation
                    </Link>
                  ),
                },

                hasP2P_POAccess && {
                  key: "p2p-po",
                  label: (
                    <Link to="/procure-to-pay/purchase-orders">
                      Purchase Orders
                    </Link>
                  ),
                },
              ],
              className: `${!hasP2PAccess && "hidden"}`,
            },

            //finance and accounting module
            {
              key: "accounts",
              icon: <FaFileInvoiceDollar size={17} />,
              label: "ACCOUNTS",
              children: [
                // Configuration
                {
                  key: "finance-configurations",
                  icon: <TbSettingsBolt size={17} />,
                  label: "Configs",
                  children: [
                    hasCOAAccess && {
                      key: "chart-of-accounts",
                      label: (
                        <Link to="/accounts/config/chart-of-accounts">
                          Chart of Accounts
                        </Link>
                      ),
                    },
                    hasBankCashbookAccess && {
                      key: "banks-cashbook",
                      label: (
                        <Link to="/accounts/config/bank-accounts">
                          Bank Accounts
                        </Link>
                      ),
                    },
                    hasRateCardAccess && {
                      key: "rates",
                      label: (
                        <Link to="/accounts/config/exchange-rates">
                          Rate Card
                        </Link>
                      ),
                    },
                    hasRateCardAccess && {
                      key: "withholding",
                      label: (
                        <Link to="/accounts/config/withholdings">
                          TDS & Charges
                        </Link>
                      ),
                    },
                  ],
                },

                hasPurchaseAPAccess && {
                  key: "purchase-payable",
                  label: (
                    <Link to="/accounts/purchase-payable">
                      Purchase Payable
                    </Link>
                  ),
                },
                hasExpenseAPAccess && {
                  key: "expense-payable",
                  label: (
                    <Link to="/accounts/expense-payable">Expense Payable</Link>
                  ),
                },
                {
                  key: "general-ledger",
                  label: (
                    <Link to="/accounts/general-ledger">General Ledger</Link>
                  ),
                  className: "!hidden",
                },
                hasTdsAPAccess && {
                  key: "tds-payable",
                  label: <Link to="/accounts/tds-payable">TDS Payable</Link>,
                },
                {
                  key: "financial-reports",
                  label: <Link to="accounts/reports">Reports</Link>,
                  className: "!hidden",
                },
              ],
              className: `${!hasFinanceAccess && "hidden"}`,
            },

            // Settings
            {
              key: "settings",
              icon: <IoMdSettings size={17} />,
              label: "SETTINGS",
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
              className: `${!hasSettingsAccess && "hidden"}`,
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
