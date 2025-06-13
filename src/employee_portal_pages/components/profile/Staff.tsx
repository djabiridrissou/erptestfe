import { useState } from "react";
import { Card, CardContent } from "../../components/ui/card";
import { EmployeeLeaveApproval } from "../../types/employee";
import { CheckCircle, Loader2 } from "lucide-react";
import { useEntityStaffsQuery } from "../../../redux/features/employee-portal-api/entityApi";

export default function Staff({ employee }) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  useState<EmployeeLeaveApproval | null>(null);

  const { data, isLoading } = useEntityStaffsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    entity_id: employee?.entity?._id,
  });


  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-success-100 text-success-800";
      case "rejected":
        return "bg-destructive-100 text-destructive-800";
      case "pending":
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  if (!employee.is_head) {
    return null;
  }

  return (
    <Card className="border border-gray-200">
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Staff</h3>
          </div>
          {data?.totalCount > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-sm bg-blue-100 text-blue-800 font-bold">
              <CheckCircle className="h-4 w-4 mr-1" /> {data?.totalCount} Staff
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : data?.data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Employee
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data?.data.map((staff) => (
                  <tr key={staff.id}>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 mr-2">
                          <span>
                            {staff?.firstname?.[0] + staff?.lastname?.[0] ||
                              "?"}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {staff?.firstname + " " + staff?.lastname}
                          </div>
                          <div className="text-xs text-gray-500">
                            Staff ID: {staff.staff_id}
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-sm text-gray-500">
            No staff.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
