import { Employee } from "../../types/employee";
import { Badge, BarChart3, CalendarPlus, CalendarX2, CheckCircle, XCircle, Info } from "lucide-react";


const StatusBadge = ({ status }: { status: string }) => {
  const badgeStyles = {
    Active: "bg-green-100 text-green-800",
    Interdicted: "bg-red-100 text-red-800",
    Terminated: "bg-red-100 text-red-800",
    Default: "bg-amber-100 text-amber-800",
  };
  const badgeIcons = {
    Active: <CheckCircle className="h-3.5 w-3.5" />,
    Interdicted: <XCircle className="h-3.5 w-3.5" />,
    Terminated: <XCircle className="h-3.5 w-3.5" />,
    Default: <Info className="h-3.5 w-3.5" />,
  };
  const style = badgeStyles[status] || badgeStyles.Default;
  const icon = badgeIcons[status] || badgeIcons.Default;

  return (
    <span className={`ml-4 flex flex-shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${style}`}>
      {icon}
      {status}
    </span>
  );
};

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
      <span className="text-indigo-600">{icon}</span>
      <span className="text-sm font-medium text-slate-600">{label}</span>
    </div>
    <span className="text-sm font-semibold text-slate-800">
      {value ?? "N/A"}
    </span>
  </div>
);


interface StatusCardProps {
  employee: Employee;
}

export default function StatusCard({ employee }: StatusCardProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };
  
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between border-b border-slate-200 p-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Employment Status
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Current role and contract information.
          </p>
        </div>
        <StatusBadge status={employee.status} />
      </div>

      <div className="p-6">
        <div className="space-y-2">
          <DetailItem
            icon={<Badge size={18} />}
            label="Staff ID"
            value={employee.staff_id}
          />
          <DetailItem
            icon={<BarChart3 size={18} />}
            label="Grade"
            value={employee.grade}
          />
          <DetailItem
            icon={<CalendarPlus size={18} />}
            label="Hire Date"
            value={formatDate(employee.hire_start_date)}
          />
          <DetailItem
            icon={<CalendarX2 size={18} />}
            label="Contract End Date"
            value={formatDate(employee.hire_end_date)}
          />
        </div>
      </div>
    </div>
  );
}