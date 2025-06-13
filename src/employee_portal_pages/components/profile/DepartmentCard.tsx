import { Card, CardContent } from "../../components/ui/card";
import { Employee } from "../../types/employee";
import { User } from "lucide-react";

interface DepartmentCardProps {
  employee: Employee;
}

export default function DepartmentCard({ employee }: DepartmentCardProps) {
  return (
    <Card className="border border-gray-200">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Department Information
            </h2>
            <p className="text-sm text-gray-500">
              Your organizational unit details
            </p>
          </div>
          {employee.is_head && (
            <span className="px-3 py-1 inline-flex items-center text-xs font-medium rounded-full bg-success-100 text-success-800">
              <User className="h-3 w-3 mr-1" />
              {/* Department */}
              Head
            </span>
          )}
        </div>
        <div className="space-y-4">
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span className="text-sm text-gray-500">Entity</span>
            <span className="text-sm font-medium">
              {employee.entity?.name || "Not assigned"}
            </span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span className="text-sm text-gray-500">Designation</span>
            <span className="text-sm font-medium">
              {employee.entity?.designation || "Not assigned"}
            </span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span className="text-sm text-gray-500">Reporting To</span>
            <span className="text-sm font-medium">
              {employee.entity?.reporting_entity_name || "Not assigned"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-500">Leave Days Remaining</span>
            <span className="text-sm font-medium">
              {employee.remaining_leave_days}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
