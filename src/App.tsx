import EmployeePortal from "./Apps/EmployeePortal";
import { Toaster } from "react-hot-toast";
import { useSelector } from "react-redux";
import { RootState } from "./redux/store";
import { useLoadUserQuery } from "./redux/features/api/apiSlice";
import Loader from "./components/Loader";
import { Routes, Route, Navigate } from "react-router-dom";
import {
  Login,
  Activate_account,
  Verify_otp,
  Set_password,
  RequestOtpReset,
  SetNewPassword,
  Users,
  Dashboard,
  MainLayout,
  Notifications,
  TimelineMessages,

  //HR module routes
  Departments,
  Entities,
  Units,
  Ranks,
  Banks,
  Branches,
  CreateEmployee,
  EditEmployee,
  ListEmployees,
  EmployeesOnLeave,
  FinancialDetails,
  Pending_leaves,
  Approved_leaves,
  Rejected_leaves,
  LeaveHoursPerDayConfig,

  ///payroll module routes
  OutstandingLeavePay,
  Attendants,
  Payroll_run,
  Payroll_test_run,
  PME,
  PayslipEmailBody,
  Status,
  BankReport,
  PaySlipReport,
  SummaryReport,
  TaxReport,
  SummaryPayReport,
  SsnitReport1,
  SsnitReport2,
  SsnitReport3,
  BackupAndRestore,
  ChangeLog,
  TaxConfiguration,
  TaxRelief,
  SsnitConfiguration,
  OvertimeConfig,
  AddRankIncrement,
  //overtime
  Rejected_overtime,
  Pending_overtime,
  Approved_overtime,
  Batch_overtime,
} from "./routes/routes";

import ProtectedRoute from "./protectedRoutes/ProtectedRoute";
import { BudgetCycles } from "./routes/budgets.routes";
import { Projects, ProjectDetails } from "./routes/projects.routes";
import {
  InventoryModule,
  AssetMgtModule,
} from "./routes/inventory_assets.routes";
import {
  P2PDashboard,
  Requests,
  Requisitions,
  RFQs,
  PurchaseOrders,
  ExpenseRequisitions,
  ExpenseReceiving,
} from "./routes/p2p";
import {
  COASegments,
  GeneralCOA,
  AccountPayablePage,
  ExpensePayablePage,
  BanksAndCashbooks,
  CurrencyRates,
  Witholdings,
  TDS_payable,
} from "./routes/finance.routes";
import SystemNoticeModal from "./components/SystemNoticeModal";

const App = () => {
  const { isLoading } = useLoadUserQuery({});
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const { privileges } = useSelector((state: RootState) => state.auth);

  // const eventSource = new EventSource(
  //   `${import.meta.env.VITE_MAIN_SERVER}/notifications/stream`,
  //   { withCredentials: true }
  // );

  // eventSource.onmessage = (event) => {
  //   const notification = JSON.parse(event.data);
  //   console.log("New Notification System :", notification);
  //   toast.success("New Notification System", { duration: 5000 });
  // };

  //assign privileges
  const hasEntitiesAccess = privileges?.includes("HR_ENTITIES");
  const hasRankAccess = privileges?.includes("HR_RANK");
  const hasBankAccess = privileges?.includes("HR_BANK");
  const hasEmployeeAccess = privileges?.includes("HR_EMPLOYEE");
  const hasLeaveAccess = privileges?.includes("HR_EMPLOYEE");
  const hasHRCongfigAccess = privileges?.includes("HR_CONFIGURATION");

  const hasPayrollConfigAccess = privileges?.includes("PAYROLL_CONFIGURATION");
  const hasPayrollTimesheetAccess = privileges?.includes("PAYROLL_TIMESHEET");
  const hasPayrollLeaveAccess = privileges?.includes(
    "PAYROLL_LEAVE_ENCASHMENT"
  );
  const hasPayrollOvertimeAccess = privileges?.includes("PAYROLL_OVERTIME");
  const hasPayrollRunAccess = privileges?.includes("PAYROLL_RUN");
  const hasPayrollTestRunAccess = privileges?.includes("PAYROLL_TEST_RUN");
  const hasPayrollReportAccess = privileges?.includes("PAYROLL_REPORT");

  const hasUserAdminAccess = privileges?.includes("SETTINGS_USER_MANAGEMENT");
  const hasBackupAccess = privileges?.includes("SETTINGS_BACKUP_RESTORE");
  const hasInventoryAccess = privileges?.includes("INVENTORY_ACCESS");
  const hasProjectAccess = privileges?.includes("PROJECT_ACCESS");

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

  const hasCOAAccess = privileges?.includes("FINANCE_COA");
  const hasPurchaseAPAccess = privileges?.includes("FINANCE_PURCHASE_PAYABLE");
  const hasExpenseAPAccess = privileges?.includes("FINANCE_EXPENSE_PAYABLE");
  const hasTdsAPAccess = privileges?.includes("FINANCE_TDS_PAYABLE");
  const hasBankCashbookAccess = privileges?.includes("FINANCE_BANK_CASHBOOK");
  const hasRateCardAccess = privileges?.includes("FINANCE_RATE_CARD");

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      {/* <SystemNoticeModal /> */}

      <Routes>
        {/* Redirect to dashboard if user is logged in */}
        <Route
          path="/user/activate-account"
          element={user ? <Navigate to="/" /> : <Activate_account />}
        />
        <Route
          path="/user/verify-otp"
          element={user ? <Navigate to="/" /> : <Verify_otp />}
        />
        <Route
          path="/user/set-password"
          element={user ? <Navigate to="/" /> : <Set_password />}
        />
        <Route
          path="/user/password-reset/request-otp"
          element={user ? <Navigate to="/" /> : <RequestOtpReset />}
        />
        <Route
          path="/user/password-reset/verify-otp-set-password"
          element={user ? <Navigate to="/" /> : <SetNewPassword />}
        />
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route
          path="/"
          element={user ? <MainLayout /> : <Navigate to="/login" />}
        >
          <Route index element={<Dashboard />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="messages" element={<TimelineMessages />} />
          <Route
            path="users"
            element={
              <ProtectedRoute hasAccess={hasUserAdminAccess}>
                <Users />
              </ProtectedRoute>
            }
          />
          <Route path="change-log" element={<ChangeLog />} />
          {/* ===============================hr routes ================================*/}
          {/* HR routes with access control */}
          {/* <Route
            path="departments"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <Departments />
              </ProtectedRoute>
            }
          /> */}
          <Route
            path="entities"
            element={
              <ProtectedRoute hasAccess={hasEntitiesAccess}>
                <Entities />
              </ProtectedRoute>
            }
          />
          {/* <Route
            path="units"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <Units />
              </ProtectedRoute>
            }
          /> */}
          <Route
            path="ranks"
            element={
              <ProtectedRoute hasAccess={hasRankAccess}>
                <Ranks />
              </ProtectedRoute>
            }
          />
          <Route
            path="banks"
            element={
              <ProtectedRoute hasAccess={hasBankAccess}>
                <Banks />
              </ProtectedRoute>
            }
          />
          <Route
            path="branches"
            element={
              <ProtectedRoute hasAccess={hasBankAccess}>
                <Branches />
              </ProtectedRoute>
            }
          />
          <Route
            path="employees"
            element={
              <ProtectedRoute hasAccess={hasEmployeeAccess}>
                <ListEmployees />
              </ProtectedRoute>
            }
          />

          <Route
            path="employees-on-leave"
            element={
              <ProtectedRoute hasAccess={hasLeaveAccess}>
                <EmployeesOnLeave />
              </ProtectedRoute>
            }
          />
          <Route
            path="create-employee"
            element={
              <ProtectedRoute hasAccess={hasEmployeeAccess}>
                <CreateEmployee />
              </ProtectedRoute>
            }
          />
          <Route
            path="edit-employee/:id"
            element={
              <ProtectedRoute hasAccess={hasEmployeeAccess}>
                <EditEmployee />
              </ProtectedRoute>
            }
          />
          <Route
            path="employee-status"
            element={
              <ProtectedRoute hasAccess={hasEmployeeAccess}>
                <Status />
              </ProtectedRoute>
            }
          />
          <Route
            path="financial-details"
            element={
              <ProtectedRoute hasAccess={hasEmployeeAccess}>
                <FinancialDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="hr-config"
            element={
              <ProtectedRoute hasAccess={hasHRCongfigAccess}>
                <LeaveHoursPerDayConfig />
              </ProtectedRoute>
            }
          />
          <Route
            path="pending-leaves"
            element={
              <ProtectedRoute hasAccess={hasLeaveAccess}>
                <Pending_leaves />
              </ProtectedRoute>
            }
          />
          <Route
            path="approved-leaves"
            element={
              <ProtectedRoute hasAccess={hasLeaveAccess}>
                <Approved_leaves />
              </ProtectedRoute>
            }
          />
          <Route
            path="rejected-leaves"
            element={
              <ProtectedRoute hasAccess={hasLeaveAccess}>
                <Rejected_leaves />
              </ProtectedRoute>
            }
          />
          {/* ===============================payroll routes ================================*/}
          {/* Payroll routes with access control */}
          <Route
            path="pending-overtime"
            element={
              <ProtectedRoute hasAccess={hasPayrollOvertimeAccess}>
                <Pending_overtime />
              </ProtectedRoute>
            }
          />
          <Route
            path="approved-overtime"
            element={
              <ProtectedRoute hasAccess={hasPayrollOvertimeAccess}>
                <Approved_overtime />
              </ProtectedRoute>
            }
          />
          <Route
            path="rejected-overtime"
            element={
              <ProtectedRoute hasAccess={hasPayrollOvertimeAccess}>
                <Rejected_overtime />
              </ProtectedRoute>
            }
          />
          <Route
            path="batch-overtime"
            element={
              <ProtectedRoute hasAccess={hasPayrollOvertimeAccess}>
                <Batch_overtime />
              </ProtectedRoute>
            }
          />
          <Route
            path="outstanding-leave-pay"
            element={
              <ProtectedRoute hasAccess={hasPayrollLeaveAccess}>
                <OutstandingLeavePay />
              </ProtectedRoute>
            }
          />
          <Route
            path="attendants"
            element={
              <ProtectedRoute hasAccess={hasPayrollTimesheetAccess}>
                <Attendants />
              </ProtectedRoute>
            }
          />
          <Route
            path="payroll-run"
            element={
              <ProtectedRoute hasAccess={hasPayrollRunAccess}>
                <Payroll_run />
              </ProtectedRoute>
            }
          />
          <Route
            path="payroll-test-run"
            element={
              <ProtectedRoute hasAccess={hasPayrollTestRunAccess}>
                <Payroll_test_run />
              </ProtectedRoute>
            }
          />
          <Route
            path="payroll-monetary"
            element={
              <ProtectedRoute hasAccess={hasPayrollConfigAccess}>
                <PME />
              </ProtectedRoute>
            }
          />
          <Route
            path="email-body"
            element={
              <ProtectedRoute hasAccess={hasPayrollConfigAccess}>
                <PayslipEmailBody />
              </ProtectedRoute>
            }
          />

          <Route
            path="bank-report"
            element={
              <ProtectedRoute hasAccess={hasPayrollReportAccess}>
                <BankReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="payslip-report"
            element={
              <ProtectedRoute hasAccess={hasPayrollReportAccess}>
                <PaySlipReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="summary-report"
            element={
              <ProtectedRoute hasAccess={hasPayrollReportAccess}>
                <SummaryReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="summary-pay-report"
            element={
              <ProtectedRoute hasAccess={hasPayrollReportAccess}>
                <SummaryPayReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="tax-report"
            element={
              <ProtectedRoute hasAccess={hasPayrollReportAccess}>
                <TaxReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="ssnit-tier1-report"
            element={
              <ProtectedRoute hasAccess={hasPayrollReportAccess}>
                <SsnitReport1 />
              </ProtectedRoute>
            }
          />
          <Route
            path="ssnit-tier2-report"
            element={
              <ProtectedRoute hasAccess={hasPayrollReportAccess}>
                <SsnitReport2 />
              </ProtectedRoute>
            }
          />
          <Route
            path="ssnit-tier3-report"
            element={
              <ProtectedRoute hasAccess={hasPayrollReportAccess}>
                <SsnitReport3 />
              </ProtectedRoute>
            }
          />
          <Route
            path="backup-restore"
            element={
              <ProtectedRoute hasAccess={hasBackupAccess}>
                <BackupAndRestore />
              </ProtectedRoute>
            }
          />
          <Route
            path="tax"
            element={
              <ProtectedRoute hasAccess={hasPayrollConfigAccess}>
                <TaxConfiguration />
              </ProtectedRoute>
            }
          />
          <Route
            path="tax-relief"
            element={
              <ProtectedRoute hasAccess={hasPayrollConfigAccess}>
                <TaxRelief />
              </ProtectedRoute>
            }
          />
          <Route
            path="overtime-config"
            element={
              <ProtectedRoute hasAccess={hasPayrollConfigAccess}>
                <OvertimeConfig />
              </ProtectedRoute>
            }
          />
          <Route
            path="ssnit"
            element={
              <ProtectedRoute hasAccess={hasPayrollConfigAccess}>
                <SsnitConfiguration />
              </ProtectedRoute>
            }
          />
          {/* <Route
            path="rank-increments"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <AddRankIncrement />
              </ProtectedRoute>
            }
          /> */}
          {/* ===============================finance routes ================================*/}
          {/* Finance routes with access control */}
          <Route
            path="accounts/config/chart-of-accounts"
            element={
              <ProtectedRoute hasAccess={hasCOAAccess}>
                <COASegments />
              </ProtectedRoute>
            }
          />
          <Route
            path="accounts/chart-of-accounts/:segment"
            element={
              <ProtectedRoute hasAccess={hasCOAAccess}>
                <GeneralCOA />
              </ProtectedRoute>
            }
          />

          <Route
            path="accounts/purchase-payable"
            element={
              <ProtectedRoute hasAccess={hasPurchaseAPAccess}>
                <AccountPayablePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="accounts/expense-payable"
            element={
              <ProtectedRoute hasAccess={hasExpenseAPAccess}>
                <ExpensePayablePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="accounts/tds-payable"
            element={
              <ProtectedRoute hasAccess={hasTdsAPAccess}>
                <TDS_payable />
              </ProtectedRoute>
            }
          />

          <Route
            path="accounts/config/bank-accounts"
            element={
              <ProtectedRoute hasAccess={hasBankCashbookAccess}>
                <BanksAndCashbooks />
              </ProtectedRoute>
            }
          />

          <Route
            path="accounts/config/exchange-rates"
            element={
              <ProtectedRoute hasAccess={hasRateCardAccess}>
                <CurrencyRates />
              </ProtectedRoute>
            }
          />

          <Route
            path="accounts/config/withholdings"
            element={
              <ProtectedRoute hasAccess={hasRateCardAccess}>
                <Witholdings />
              </ProtectedRoute>
            }
          />

          {/* ===============================Project Modules routes ================================*/}
          {/* project routes with access control */}
          <Route path="project">
            <Route
              path="all"
              element={
                <ProtectedRoute hasAccess={hasProjectAccess}>
                  <Projects />
                </ProtectedRoute>
              }
            />
            <Route
              path="details/:id"
              element={
                <ProtectedRoute hasAccess={hasProjectAccess}>
                  <ProjectDetails />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* ===============================Inventory Modules routes ================================*/}
          {/* project routes with access control */}
          <Route path="inventory">
            <Route
              index
              element={
                <ProtectedRoute hasAccess={hasInventoryAccess}>
                  <InventoryModule />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* ===============================Asset Modules routes ================================*/}
          {/* project routes with access control */}
          <Route path="assets-mgt">
            <Route index element={<AssetMgtModule />} />
          </Route>

          {/* ===============================P2P Modules routes ================================*/}
          {/* p2p routes with access control */}
          <Route path="procure-to-pay">
            <Route
              index
              element={
                <ProtectedRoute hasAccess={hasP2PAccess}>
                  <P2PDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="purchase-requests"
              element={
                <ProtectedRoute hasAccess={hasP2P_PurchaseRequestAccess}>
                  <Requisitions />
                </ProtectedRoute>
              }
            />
            <Route
              path="expense-requests"
              element={
                <ProtectedRoute hasAccess={hasP2P_ExpenseRequestsAccess}>
                  <ExpenseRequisitions />
                </ProtectedRoute>
              }
            />
            <Route
              path="expense-receiving"
              element={
                <ProtectedRoute hasAccess={hasP2P_ExpenseReceivingAccess}>
                  <ExpenseReceiving />
                </ProtectedRoute>
              }
            />
            <Route
              path="request-for-quotations"
              element={
                <ProtectedRoute hasAccess={hasP2P_RFQAccess}>
                  <RFQs />
                </ProtectedRoute>
              }
            />
            <Route
              path="purchase-orders"
              element={
                <ProtectedRoute hasAccess={hasP2P_POAccess}>
                  <PurchaseOrders />
                </ProtectedRoute>
              }
            />
          </Route>
        </Route>
      </Routes>

      <EmployeePortal />

      <Toaster position="top-right" reverseOrder={false} />
    </>
  );
};

export default App;
