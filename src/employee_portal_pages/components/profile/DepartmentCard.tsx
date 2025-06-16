import { capitalizeFirstLetter } from "@/utils/helperFunction";
import { Employee } from "../../types/employee";
import { Building2, Badge, UserSquare, CalendarDays, Crown } from "lucide-react";

// A reusable component for consistently styled detail items.
const DetailItem = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number | undefined;
}) => (
  <div className="flex items-center justify-between border-b border-slate-100 py-4 last:border-b-0">
    <div className="flex items-center gap-3">
      {/* Icon with a subtle teal color for accent */}
      <span className="text-teal-600">{icon}</span>
      <span className="text-sm font-medium text-slate-600">{label}</span>
    </div>
    <span className="text-sm font-semibold text-slate-800">
      {value ?? "Not assigned"}
    </span>
  </div>
);


interface DepartmentCardProps {
  employee: Employee;
}

export default function DepartmentCard({ employee }: DepartmentCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Card Header */}
      <div className="flex items-start justify-between border-b border-slate-200 p-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Department Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Current organizational and role details.
          </p>
        </div>
        {employee.is_head && (
          <span className="ml-4 flex flex-shrink-0 items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            <Crown className="h-4 w-4" />
            Head of Department
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="p-6">
        <div className="space-y-2">
          <DetailItem
            icon={<Building2 size={18} />}
            label="Entity"
            value={employee.entity?.name}
          />
          <DetailItem
            icon={<Badge size={18} />}
            label="Designation"
            value={capitalizeFirstLetter(employee.entity?.designation)}
          />
          <DetailItem
            icon={<UserSquare size={18} />}
            label="Reporting To"
            value={employee.entity?.reporting_entity_name}
          />
          <DetailItem
            icon={<CalendarDays size={18} />}
            label="Leave Days Remaining"
            value={employee.remaining_leave_days}
          />
        </div>
      </div>
    </div>
  );
}