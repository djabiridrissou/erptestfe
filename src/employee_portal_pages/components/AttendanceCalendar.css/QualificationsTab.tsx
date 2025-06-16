import React, { useState } from "react";
import { Employee } from "../../types/employee"; 
import {
  Plus,
  Edit,
  Trash2,
  Calendar,
  Award,
  BookOpen,
  ClipboardCheck,
  Star,
} from "lucide-react";

// --- Reusable Type Definition ---
type QualificationItem = {
  _id: string;
  name: string;
  institution?: string; 
  body?: string;
  start_date: string;
  end_date: string;
  certification?: string; 
  expires?: boolean; 
  proficiency_level?: string; 
};

// --- Helper Functions & Components ---
const formatDate = (dateString: string) => {
  if (!dateString) return "Present";
  return new Date(dateString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
  });
};

// A single, powerful card component for list items
const QualificationCard = ({
  item,
  icon,
  iconBgColor,
  onEdit,
  onDelete,
}: {
  item: QualificationItem;
  icon: React.ReactNode;
  iconBgColor: string;
  onEdit: (item: QualificationItem) => void;
  onDelete: (item: QualificationItem) => void;
}) => (
  <div className="group relative flex items-start gap-x-4 pl-10">
    {/* Timeline vertical line */}
    <div className="absolute left-4 top-5 h-full w-px bg-slate-200 group-last:hidden"></div>
    {/* Icon */}
    <div
      className={`absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full ${iconBgColor}`}
    >
      {icon}
    </div>
    {/* Content */}
    <div className="flex-1 rounded-md border border-slate-200 bg-white p-4 transition-shadow duration-200 group-hover:shadow-md">
      <h4 className="font-bold text-slate-800">{item.name}</h4>
      <p className="text-sm text-slate-500">{item.institution || item.body}</p>

      {/* Training-specific details */}
      {item.certification && (
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            Certificate: {item.certification}
          </span>
          {item.expires && (
            <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
              Expires
            </span>
          )}
        </div>
      )}

      <div className="mt-2 text-xs font-medium text-slate-400 flex items-center">
        <Calendar className="mr-1.5 h-3.5 w-3.5" />
        {formatDate(item.start_date)} - {formatDate(item.end_date)}
      </div>
    </div>
    {/* Hover Actions */}
    {/* <div className="absolute right-3 top-3 flex space-x-1 opacity-0 transition-opacity group-hover:opacity-100">
      <button
        onClick={() => onEdit(item)}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-teal-100 hover:text-teal-600"
      >
        <Edit className="h-4 w-4" />
      </button>
      <button
        onClick={() => onDelete(item)}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-red-100 hover:text-red-600"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div> */}
  </div>
);

// --- Main Component ---
interface QualificationsTabProps {
  employee: Employee;
}

export default function QualificationsTab({
  employee,
}: QualificationsTabProps) {
  const [activeTab, setActiveTab] = useState("academic");

  const handleAddItem = (type: string) => alert(`Adding new ${type}...`);
  const handleEditItem = (item: QualificationItem) =>
    alert(`Editing: ${item.name}`);
  const handleDeleteItem = (item: QualificationItem) =>
    alert(`Deleting: ${item.name}`);

  const renderContent = () => {
    switch (activeTab) {
      case "academic":
      case "professional":
      case "trainings":
        const isAcademic = activeTab === "academic";
        const isProfessional = activeTab === "professional";

        const data = isAcademic
          ? employee.academic_qualifications
          : isProfessional
          ? employee.professional_qualifications
          : employee.trainings;
        const title = isAcademic
          ? "Academic Qualifications"
          : isProfessional
          ? "Professional Qualifications"
          : "Training & Certifications";
        const icon = isAcademic ? (
          <BookOpen className="h-4 w-4 text-sky-600" />
        ) : isProfessional ? (
          <Award className="h-4 w-4 text-indigo-600" />
        ) : (
          <ClipboardCheck className="h-4 w-4 text-green-600" />
        );
        const iconBg = isAcademic
          ? "bg-sky-100"
          : isProfessional
          ? "bg-indigo-100"
          : "bg-green-100";

        return (
          <>
            {data && data.length > 0 ? (
              <div className="space-y-6">
                {data.map((item) => (
                  <QualificationCard
                    key={item._id}
                    item={item}
                    icon={icon}
                    iconBgColor={iconBg}
                    onEdit={handleEditItem}
                    onDelete={handleDeleteItem}
                  />
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-slate-500">
                No {title.toLowerCase()} added yet.
              </div>
            )}
          </>
        );

      case "skills":
        return (
          <>
            {employee.special_skills && employee.special_skills.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {employee.special_skills.map((skill: any) => (
                  <div
                    key={skill._id}
                    className="group relative rounded-lg border border-slate-200 bg-white p-4 transition-shadow hover:shadow-md"
                  >
                    <h4 className="font-bold text-slate-800">{skill.name}</h4>
                    <p className="mt-1 flex items-center text-sm text-slate-500">
                      <Star className="mr-1.5 h-4 w-4 text-amber-400" />
                      {skill.proficiency_level}
                    </p>
                    <div className="absolute right-3 top-3 flex space-x-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        onClick={() => handleEditItem(skill)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-teal-100 hover:text-teal-600"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(skill)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-red-100 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-slate-500">
                No special skills added yet.
              </div>
            )}
          </>
        );
      default:
        return null;
    }
  };

  const TABS = [
    { id: "academic", label: "Academic" },
    { id: "professional", label: "Professional" },
    { id: "trainings", label: "Trainings" },
    { id: "skills", label: "Special Skills" },
  ];

  const currentTabLabel = TABS.find((t) => t.id === activeTab)?.label || "";

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 shadow-sm">
      {/* Custom Tabs Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white p-4 px-6">
        <div className="flex space-x-1 sm:space-x-4">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors duration-200
                        ${
                          activeTab === tab.id
                            ? "bg-teal-50 text-teal-700"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {/* <button
          onClick={() => handleAddItem(currentTabLabel)}
          className="flex items-center gap-2 rounded-md bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add {currentTabLabel}</span>
        </button> */}
      </div>

      {/* Tab Content */}
      <div className="p-6">{renderContent()}</div>
    </div>
  );
}
