import PageLayout from "../components/layout/PageLayout";
import StatusCard from "../components/profile/StatusCard";
import DepartmentCard from "../components/profile/DepartmentCard";
import PersonalDetails from "../components/profile/PersonalDetails";
import QualificationsTab from "../components/profile/QualificationsTab";
import { RootState } from "../../redux/store";
import { useSelector } from "react-redux";
import SubordinateEntities from "../components/profile/SubordinateEntities";
import Staff from "../components/profile/Staff";
import HighlightedCalendar from "../components/profile/HighlightedCalendar";

export default function ProfilePage() {
  const { employee } = useSelector((state: RootState) => state.employee_auth);

  return (
    <PageLayout
      title="My Profile"
      description="Manage your personal information and professional details"
    >
      {/* Status and Entity Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <StatusCard employee={employee} />
        <DepartmentCard employee={employee} />
      </div>

      {/* Personal Details */}
      <PersonalDetails employee={employee} />

      {/* Qualifications and Skills Tabs */}
      <div className="mt-6">
        <QualificationsTab employee={employee} />
      </div>

      <div className="flex gap-5 mt-6">
        <div className="w-1/2">
          <SubordinateEntities employee={employee} />
        </div>
        <div className="w-1/2">
          <Staff employee={employee} />
        </div>
      </div>
    </PageLayout>
  );
}
