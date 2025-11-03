import { Routes, Route, Navigate } from "react-router-dom";
import EmployeePortalLayout from "../layout/EmployeePortalLayout";
import DashboardEP from "../components/EmployeePortal/DashboardEP";
import Leave from "../employee_portal_pages/Leave";
import Login from "../employee_portal_pages/Login";
import Activate_account from "../employee_portal_pages/Activate_account";
import Verify_otp from "../employee_portal_pages/Verify_otp";
import Set_password from "../employee_portal_pages/Set_password";
import { useLoadEmployeeQuery } from "../redux/features/api/employee-portalSlice";
import Loader from "../components/Loader";
import Notifications from "../employee_portal_pages/Notifications";
import Pending_leaves from "../employee_portal_pages/leaves/EPending_leaves";
import Rejected_leaves from "../employee_portal_pages/leaves/ERejected_leaves";
import Approved_leaves from "../employee_portal_pages/leaves/EApproved_leaves";
import Overtime from "../employee_portal_pages/overtime/Overtime";
import Pending_overtime from "../employee_portal_pages/overtiime_mgt/EPending_overtime";
import Approved_overtime from "../employee_portal_pages/overtiime_mgt/EApproved_overtime";
import Rejected_overtime from "../employee_portal_pages/overtiime_mgt/ERejected_overtime";
import EmployeeRequestOtpReset from "../employee_portal_pages/reset_password/EmployeeRequestOtpReset";
import EmployeeSetNewPassword from "../employee_portal_pages/reset_password/EmployeeSetNewPassword";
import EBatch_overtime from "../employee_portal_pages/overtiime_mgt/EBatch_overtime";
import EProjects from "../employee_portal_pages/projects/EProjects";
import EProjectDetails from "../employee_portal_pages/projects/EProjectDetails";
import ETimelineMessages from "../employee_portal_pages/ETimelineMessages";

// =====
import ProfilePage from "../employee_portal_pages/pages/profile-page";
import LeavePage from "../employee_portal_pages/pages/leave-page";
import LeaveManagementPage from "../employee_portal_pages/pages/leave-management-page";
import SettingsPage from "../employee_portal_pages/pages/settings-page";
import AllStockRequistions from "@/employee_portal_pages/stock-requests/requisitions/AllStockRequistions";
import ApproverAllStockRequistions from "@/employee_portal_pages/stock-requests/approver-requestions/ApproverAllStockRequistions";

import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

const EmployeePortal = () => {
  const { isLoading } = useLoadEmployeeQuery({});
  const { employee } = useSelector((state: RootState) => state.employee_auth);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <Routes>
        <Route
          path="/employee"
          element={employee ? <Navigate to="/employee-portal" /> : <Login />}
        />

        <Route
          path="/employee/activate-account"
          element={
            employee ? <Navigate to="/employee-portal" /> : <Activate_account />
          }
        />
        <Route
          path="/employee/verify-otp"
          element={
            employee ? <Navigate to="/employee-portal" /> : <Verify_otp />
          }
        />
        <Route
          path="/employee/set-password"
          element={
            employee ? <Navigate to="/employee-portal" /> : <Set_password />
          }
        />

        <Route
          path="/employee/password-reset/request-otp"
          element={
            employee ? (
              <Navigate to="/employee-portal" />
            ) : (
              <EmployeeRequestOtpReset />
            )
          }
        />
        <Route
          path="/employee/password-reset/verify-otp-set-password"
          element={
            employee ? (
              <Navigate to="/employee-portal" />
            ) : (
              <EmployeeSetNewPassword />
            )
          }
        />

        <Route
          path="/employee-portal"
          element={
            employee ? <EmployeePortalLayout /> : <Navigate to="/employee" />
          }
        >
          <Route index element={<ProfilePage />} />
          <Route path="leave-history" element={<Leave />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="pending-leaves" element={<Pending_leaves />} />
          <Route path="approved-leaves" element={<Approved_leaves />} />
          <Route path="rejected-leaves" element={<Rejected_leaves />} />
          <Route path="overtime" element={<Overtime />} />
          <Route path="pending-overtime" element={<Pending_overtime />} />;
          <Route path="approved-overtime" element={<Approved_overtime />} />;
          <Route path="rejected-overtime" element={<Rejected_overtime />} />;
          <Route path="batch-overtime" element={<EBatch_overtime />} />;
          <Route path="projects" element={<EProjects />} />;
          <Route path="project/details/:id" element={<EProjectDetails />} />;
          <Route path="messages" element={<ETimelineMessages />} />;
          {/* new routes */}
          <Route path="my-stock-requests" element={<AllStockRequistions />} />
          <Route
            path="stock-requests"
            element={<ApproverAllStockRequistions />}
          />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="leave" element={<LeavePage />} />
          <Route path="leave-management" element={<LeaveManagementPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </>
  );
};

export default EmployeePortal;
