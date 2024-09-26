import { Routes, Route } from "react-router-dom";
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

const EmployeePortal = () => {
  const { isLoading } = useLoadEmployeeQuery({});

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <Routes>
        <Route path="/employee" element={<Login />} />
        <Route
          path="/employee/activate-account"
          element={<Activate_account />}
        />
        <Route path="/employee/verify-otp" element={<Verify_otp />} />
        <Route path="/employee/set-password" element={<Set_password />} />

        <Route
          path="/employee/password-reset/request-otp"
          element={<EmployeeRequestOtpReset />}
        />
        <Route
          path="/employee/password-reset/verify-otp-set-password"
          element={<EmployeeSetNewPassword />}
        />

        <Route path="/employee-portal" element={<EmployeePortalLayout />}>
          <Route index element={<DashboardEP />} />
          <Route path="leave-history" element={<Leave />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="pending-leaves" element={<Pending_leaves />} />
          <Route path="approved-leaves" element={<Approved_leaves />} />
          <Route path="rejected-leaves" element={<Rejected_leaves />} />
          <Route path="overtime" element={<Overtime />} />
          <Route path="pending-overtime" element={<Pending_overtime />} />;
          <Route path="approved-overtime" element={<Approved_overtime />} />;
          <Route path="rejected-overtime" element={<Rejected_overtime />} />;
        </Route>
      </Routes>
    </>
  );
};

export default EmployeePortal;
