import { useState } from "react";
import { Employee } from "../../types/employee";
import { Loader2, Search, Network } from "lucide-react";
import { useEntityReporteesQuery } from "../../../redux/features/employee-portal-api/entityApi";

export default function SubordinateEntities({
  employee,
}: {
  employee: Employee;
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const [page] = useState(1);
  const [limit] = useState(50);
  const [sortField] = useState("name");
  const [sortOrder] = useState("asc");

  const { data, isLoading } = useEntityReporteesQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    entity_id: employee?.entity?._id,
  });

  if (!employee.is_head) {
    return null;
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Card Header with Title and Search */}
      <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Subordinate Entities
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Departments and units that report to you.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by entity name..."
            className="w-full rounded-md border border-slate-300 bg-transparent py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
          />
        </div>
      </div>

      <div className="h-[450px] overflow-y-auto p-3">
        {isLoading ? (
          <div className="flex h-full w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
          </div>
        ) : data?.data && data.data.length > 0 ? (
          <div className="space-y-2">
            {data.data.map((entity) => (
              <div
                key={entity.id}
                className="flex cursor-pointer items-center gap-4 rounded-lg p-3 transition-colors hover:bg-slate-50"
              >
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <Network size={20} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-800">{entity.name}</p>
                  <p className="text-xs text-slate-500">{entity.designation}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-center">
            <Network className="h-12 w-12 text-slate-300" />
            <p className="mt-4 font-semibold text-slate-600">
              No Subordinate Entities Found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {searchTerm
                ? "No entities match your search criteria."
                : "There are no entities reporting to you."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
