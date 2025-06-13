import { AlertCircle } from "lucide-react";
import PageLayout from "../components/layout/PageLayout";
import LeaveApproval from "../components/leave/LeaveApproval";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { useEffect, useState } from "react";
import ApprovedLeaves from "../components/leave/ApprovedLeaves";
import RejectedLeaves from "../components/leave/RejectedLeaves";

export default function LeaveManagementPage() {
  const { employee } = useSelector((state: RootState) => state.employee_auth);
  const [activeTab, setActiveTab] = useState(
    localStorage.getItem("activeTab") || "pending"
  );


  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);

    return () => {
      localStorage.removeItem("activeTab");
    };
  }, [activeTab]);

  if (!employee.is_head) {
    return (
      <PageLayout
        title="Leave Management"
        description="Manage team leave requests"
      >
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            You do not have permission to access the leave management page. This
            feature is only available for department heads.
          </AlertDescription>
        </Alert>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Leave Management"
      description="Review and manage leave requests from your team"
    >
      <Tabs
        defaultValue="academic"
        onValueChange={setActiveTab}
        value={activeTab}
      >
        <TabsList className="border-b border-gray-200 w-full rounded-none px-6">
          <TabsTrigger
            value="pending"
            className="data-[state=active]:text-yellow-600 data-[state=active]:border-yellow-500 data-[state=active]:border-b-2 rounded-none"
          >
            Pending
          </TabsTrigger>
          <TabsTrigger
            value="approved"
            className="data-[state=active]:text-green-600 data-[state=active]:border-green-500 data-[state=active]:border-b-2 rounded-none"
          >
            Approved
          </TabsTrigger>
          <TabsTrigger
            value="rejected"
            className="data-[state=active]:text-red-600 data-[state=active]:border-red-500 data-[state=active]:border-b-2 rounded-none"
          >
            Rejected
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="p-6">
          <LeaveApproval employee={employee} />
        </TabsContent>

        <TabsContent value="approved" className="p-6">
          <ApprovedLeaves employee={employee} />
        </TabsContent>

        <TabsContent value="rejected" className="p-6">
          <RejectedLeaves employee={employee} />
        </TabsContent>
      </Tabs>
    </PageLayout>
  );
}
