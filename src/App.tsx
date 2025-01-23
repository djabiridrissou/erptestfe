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
import { InventoryModule } from "./routes/inventory.routes";
import {
  P2PDashboard,
  Requests,
  Requisitions,
  RFQs,
  PurchaseOrders,
} from "./routes/p2p";
import {
  COASegments,
  GeneralCOA,
  AccountPayablePage,
  ExpensePayablePage,
  BanksAndCashbooks,
  CurrencyRates,
} from "./routes/finance.routes";

const App = () => {
  const { isLoading } = useLoadUserQuery({});
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const { privileges } = useSelector((state: RootState) => state.auth);

  //assign privileges
  const hasHRAccess = privileges?.includes("HR_ACCESS");
  const hasPayrollAccess = privileges?.includes("PAYROLL_ACCESS");
  const hasPayrollProcessingAccess = privileges?.includes(
    "PAYROLL_PROCESSING_ACCESS"
  );

  const hasFinalReportAccess = privileges?.includes("FINAL_REPORTS_ACCESS");

  const hasUserAdminAccess = privileges?.includes("USERS_ADMINISTRATION");
  const hasBackupAccess = privileges?.includes("BACKUP_ACCESS");
  const hasInventoryAccess = privileges?.includes("INVENTORY_ACCESS");

  const hasFinanceAccess = privileges?.includes("USERS_ADMINISTRATION");

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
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
              <ProtectedRoute hasAccess={hasHRAccess}>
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
              <ProtectedRoute hasAccess={hasHRAccess}>
                <Ranks />
              </ProtectedRoute>
            }
          />
          <Route
            path="banks"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <Banks />
              </ProtectedRoute>
            }
          />
          <Route
            path="branches"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <Branches />
              </ProtectedRoute>
            }
          />
          <Route
            path="employees"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <ListEmployees />
              </ProtectedRoute>
            }
          />

          <Route
            path="employees-on-leave"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <EmployeesOnLeave />
              </ProtectedRoute>
            }
          />
          <Route
            path="create-employee"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <CreateEmployee />
              </ProtectedRoute>
            }
          />
          <Route
            path="edit-employee/:id"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <EditEmployee />
              </ProtectedRoute>
            }
          />
          <Route
            path="employee-status"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <Status />
              </ProtectedRoute>
            }
          />
          <Route
            path="financial-details"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <FinancialDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="hr-config"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <LeaveHoursPerDayConfig />
              </ProtectedRoute>
            }
          />
          <Route
            path="pending-leaves"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <Pending_leaves />
              </ProtectedRoute>
            }
          />
          <Route
            path="approved-leaves"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <Approved_leaves />
              </ProtectedRoute>
            }
          />
          <Route
            path="rejected-leaves"
            element={
              <ProtectedRoute hasAccess={hasHRAccess}>
                <Rejected_leaves />
              </ProtectedRoute>
            }
          />
          {/* ===============================payroll routes ================================*/}
          {/* Payroll routes with access control */}
          <Route
            path="pending-overtime"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <Pending_overtime />
              </ProtectedRoute>
            }
          />
          <Route
            path="approved-overtime"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <Approved_overtime />
              </ProtectedRoute>
            }
          />
          <Route
            path="rejected-overtime"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <Rejected_overtime />
              </ProtectedRoute>
            }
          />
          <Route
            path="batch-overtime"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <Batch_overtime />
              </ProtectedRoute>
            }
          />
          <Route
            path="outstanding-leave-pay"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <OutstandingLeavePay />
              </ProtectedRoute>
            }
          />
          <Route
            path="attendants"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <Attendants />
              </ProtectedRoute>
            }
          />
          <Route
            path="payroll-run"
            element={
              <ProtectedRoute hasAccess={hasPayrollProcessingAccess}>
                <Payroll_run />
              </ProtectedRoute>
            }
          />
          <Route
            path="payroll-test-run"
            element={
              <ProtectedRoute hasAccess={hasPayrollProcessingAccess}>
                <Payroll_test_run />
              </ProtectedRoute>
            }
          />
          <Route
            path="payroll-monetary"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <PME />
              </ProtectedRoute>
            }
          />
          <Route
            path="email-body"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <PayslipEmailBody />
              </ProtectedRoute>
            }
          />

          <Route
            path="bank-report"
            element={
              <ProtectedRoute hasAccess={hasFinalReportAccess}>
                <BankReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="payslip-report"
            element={
              <ProtectedRoute hasAccess={hasFinalReportAccess}>
                <PaySlipReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="summary-report"
            element={
              <ProtectedRoute hasAccess={hasFinalReportAccess}>
                <SummaryReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="summary-pay-report"
            element={
              <ProtectedRoute hasAccess={hasFinalReportAccess}>
                <SummaryPayReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="tax-report"
            element={
              <ProtectedRoute hasAccess={hasFinalReportAccess}>
                <TaxReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="ssnit-tier1-report"
            element={
              <ProtectedRoute hasAccess={hasFinalReportAccess}>
                <SsnitReport1 />
              </ProtectedRoute>
            }
          />
          <Route
            path="ssnit-tier2-report"
            element={
              <ProtectedRoute hasAccess={hasFinalReportAccess}>
                <SsnitReport2 />
              </ProtectedRoute>
            }
          />
          <Route
            path="ssnit-tier3-report"
            element={
              <ProtectedRoute hasAccess={hasFinalReportAccess}>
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
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <TaxConfiguration />
              </ProtectedRoute>
            }
          />
          <Route
            path="tax-relief"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <TaxRelief />
              </ProtectedRoute>
            }
          />
          <Route
            path="overtime-config"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
                <OvertimeConfig />
              </ProtectedRoute>
            }
          />
          <Route
            path="ssnit"
            element={
              <ProtectedRoute hasAccess={hasPayrollAccess}>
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
            path="finance/chart-of-accounts"
            element={
              <ProtectedRoute hasAccess={hasFinanceAccess}>
                <COASegments />
              </ProtectedRoute>
            }
          />
          <Route
            path="finance/chart-of-accounts/:segment"
            element={
              <ProtectedRoute hasAccess={hasFinanceAccess}>
                <GeneralCOA />
              </ProtectedRoute>
            }
          />

          <Route
            path="finance/purchase-payable"
            element={
              <ProtectedRoute hasAccess={hasFinanceAccess}>
                <AccountPayablePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="finance/expense-payable"
            element={
              <ProtectedRoute hasAccess={hasFinanceAccess}>
                <ExpensePayablePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="finance/bank-accounts"
            element={
              <ProtectedRoute hasAccess={hasFinanceAccess}>
                <BanksAndCashbooks />
              </ProtectedRoute>
            }
          />

          <Route
            path="finance/exchange-rates"
            element={
              <ProtectedRoute hasAccess={hasFinanceAccess}>
                <CurrencyRates />
              </ProtectedRoute>
            }
          />

          {/* ===============================Budget Modules routes ================================*/}
          {/* budget routes with access control */}
          <Route path="budget">
            <Route path="budget-cycles" element={<BudgetCycles />} />
          </Route>

          {/* ===============================Project Modules routes ================================*/}
          {/* project routes with access control */}
          <Route path="project">
            <Route path="all" element={<Projects />} />
            <Route path="details/:id" element={<ProjectDetails />} />
          </Route>

          {/* ===============================Inventory Modules routes ================================*/}
          {/* project routes with access control */}
          <Route path="inventory">
            <Route index element={<InventoryModule />} />
          </Route>

          {/* ===============================P2P Modules routes ================================*/}
          {/* project routes with access control */}
          <Route path="procure-to-pay">
            <Route index element={<P2PDashboard />} />
            <Route path="purchase-requests" element={<Requisitions />} />
            <Route path="request-for-quotations" element={<RFQs />} />
            <Route path="purchase-orders" element={<PurchaseOrders />} />
          </Route>
        </Route>
      </Routes>

      {/* {hasInventoryAccess && <Inventory />}  */}

      <EmployeePortal />

      <Toaster position="top-right" reverseOrder={false} />
    </>
  );
};

export default App;
