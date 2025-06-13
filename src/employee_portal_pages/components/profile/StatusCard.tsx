import { Card, CardContent } from "../../components/ui/card";
import { Employee } from "../../types/employee";

interface StatusCardProps {
  employee: Employee;
}

export default function StatusCard({ employee }: StatusCardProps) {
  return (
    <Card className="border border-gray-200">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Employment Status</h2>
            <p className="text-sm text-gray-500">Current employment information</p>
          </div>
          <span className={`px-3 py-1 inline-flex text-xs font-medium rounded-full 
                      ${employee.status === 'Active' 
                        ? 'bg-success-100 text-success-800' 
                        : employee.status === 'Interdicted'
                          ? 'bg-destructive-100 text-destructive-800'
                          : 'bg-yellow-100 text-yellow-800'}`}>
            {employee.status}
          </span>
        </div>
        <div className="space-y-4">
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span className="text-sm text-gray-500">Staff ID</span>
            <span className="text-sm font-medium">{employee.staff_id}</span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span className="text-sm text-gray-500">Grade</span>
            <span className="text-sm font-medium">{employee.grade}</span>
          </div>
          <div className="flex justify-between border-b border-gray-100 pb-2">
            <span className="text-sm text-gray-500">Hire Date</span>
            <span className="text-sm font-medium">{employee.hire_start_date}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-500">Contract End Date</span>
            <span className="text-sm font-medium">{employee.hire_end_date}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
