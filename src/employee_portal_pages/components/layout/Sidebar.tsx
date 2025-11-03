import { Link, useLocation, useSearchParams } from "react-router-dom";
import { cn } from "../../lib/utils";
import { Button } from "../../components/ui/button";
import {
  Loader2,
  User,
  Calendar,
  Users,
  Settings,
  LogOut,
  Loader,
  ChevronDown,
  ChevronRight,
  ClipboardList,
} from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import { useEmployeeImageQuery } from "../../../redux/features/employee/employeeApi";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useEmployeeLogoutMutation } from "../../../redux/features/employee-portal-api/authApi";
import { useNavigate } from "react-router-dom";
import { FaFolderOpen } from "react-icons/fa6";
import { MdInventory2 } from "react-icons/md";
import { capitalizeFirstLetter } from "@/utils/helperFunction";

export default function Sidebar({ className, sidebarOpen }) {
  const location = useLocation();
  const navigate = useNavigate();

  // State for collapsible sections
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    "permit-management": false,
    "monitoring-compliance": false,
    "financial-management": false,
  });

  const { employee } = useSelector((state: RootState) => state.employee_auth);
  const [
    logout,
    { data: logoutData, isSuccess, isLoading: loggingOut, error },
  ] = useEmployeeLogoutMutation();

  console.log(employee);

  const passport_image = employee?.passport_image
    ? employee?.passport_image
    : "";

  const { data, isLoading } = useEmployeeImageQuery({
    id: passport_image,
  });

  const imgUrl = data?.data?.img_url;

  const logOutHandler = async (e: any) => {
    e.preventDefault();
    try {
      await logout({});
    } catch (error) {
      toast.error("Logout failed. Please try again later.");
    }
  };

  useEffect(() => {
    if (isSuccess) {
      try {
        toast.success(logoutData?.message, { duration: 5000 });
        navigate("/employee");
      } catch (error) {
        console.log(error);
      }
    }
  }, [isSuccess, error]);

  const toggleSection = (sectionKey: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  const navItems = [
    {
      path: "/employee-portal/settings",
      label: "Settings",
      icon: <Settings className="w-5 h-5 mr-2" />,
    },
  ];

  const ipbmsNavItems = [
    // Main Menu
    {
      section: "MAIN MENU",
      items: [
        {
          path: "/employee-portal/profile",
          label: "My Profile",
          icon: <User className="w-5 h-5 mr-2" />,
          show:true
        },
        {
          path: "/employee-portal/my-stock-requests",
          label: "My Stock Requests",
          icon: <MdInventory2 className="w-5 h-5 mr-2" />,
          show: !employee?.is_head,
        },
        {
          path: "/employee-portal/stock-requests",
          label: `${capitalizeFirstLetter(
            employee.entity.designation
          )} Stock Requests`,
          icon: <MdInventory2 className="w-5 h-5 mr-2" />,
          show: employee?.is_head,
        },
      ],
    },

    // Leave Management
    {
      section: "Leave",
      sectionKey: "leave-management",
      collapsible: true,
      items: [
        {
          path: "/employee-portal/leave",
          label: "My Leave",
          icon: <Calendar className="w-5 h-5 mr-2" />,
        },
        {
          path: "/employee-portal/leave-management",
          label: "Leave Mgt",
          icon: <Users className="w-5 h-5 mr-2" />,
          show: employee?.is_head,
        },
      ],
    },
    // Overtime Management
    // {
    //   section: "Overtime",
    //   sectionKey: "overtime-management",
    //   collapsible: true,
    //   items: [
    //     {
    //       path: "/employee-portal/overtime",
    //       label: "My Overtime",
    //       icon: <ClipboardList className="w-5 h-5 mr-2" />,
    //     },
    //     {
    //       path: "/employee-portal/overtime-managemnt",
    //       label: "Overtime Mgt",
    //       icon: <FaFolderOpen className="w-5 h-5 mr-2" />,
    //     },
    //   ],
    // },
  ];

  if (isLoading) {
    return <Loader />;
  }

  return (
    <aside
      className={cn(
        "fixed top-0 left-0 z-40 h-screen w-64 !bg-[#660013]  text-white flex-shrink-0",
        `${!sidebarOpen && "hidden"}`
      )}
    >
      <div className="h-full flex flex-col">
        {/* Employee Profile Section (if employee exists) */}
        {employee && (
          <div className="p-4 border-b border-[#D32F2F] mt-[60px]">
            <div className="flex flex-col items-center">
              {false ? (
                <div className="flex flex-col items-center space-y-2">
                  <Loader2 className="h-10 w-10 animate-spin text-white" />
                  <p className="text-sm text-green-200">Loading profile...</p>
                </div>
              ) : (
                <>
                  {imgUrl ? (
                    <div className="w-16 h-16 rounded-full border-2 border-white bg-[#D32F2F] shadow-md flex-shrink-0 mb-2">
                      <img
                        src={imgUrl || "/images/user-avatar.png"}
                        alt="Employee Photo"
                        className="w-full h-full rounded-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-[#D32F2F] flex items-center justify-center mb-2">
                      <span className="text-lg font-semibold">
                        {employee.firstname[0]}
                        {employee.lastname[0]}
                      </span>
                    </div>
                  )}

                  <h3 className="font-medium text-center text-sm">
                    {employee.firstname} {employee.lastname}
                  </h3>
                  <p className="text-xs text-green-200 text-center">
                    {employee.grade}
                  </p>
                  <div className="mt-1 flex flex-wrap justify-center gap-1">
                    <span className="text-xs bg-[#D32F2F] px-2 py-1 rounded">
                      {employee.staff_id}
                    </span>
                    {employee.is_head && (
                      <span className="text-xs bg-[#D32F2F] px-2 py-1 rounded flex items-center">
                        <User className="h-3 w-3 mr-1" />
                        Head
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          {/* IPBMS Navigation Items */}
          {ipbmsNavItems.map((section, sectionIndex) => (
            <div key={sectionIndex} className="mb-6">
              {section.collapsible ? (
                <>
                  <div className="px-4 mb-2">
                    <button
                      onClick={() => toggleSection(section.sectionKey!)}
                      className="w-full flex items-center justify-between text-xs  text-white font-extrabold uppercase tracking-wider hover:text-white transition-colors"
                    >
                      <span>{section.section}</span>
                      {expandedSections[section.sectionKey!] ? (
                        <ChevronDown className="w-3 h-3" />
                      ) : (
                        <ChevronRight className="w-3 h-3" />
                      )}
                    </button>
                  </div>

                  {expandedSections[section.sectionKey!] && (
                    <ul className="space-y-1">
                      {section.items.map((item) => (
                        <li key={item.path}>
                          <Link to={item.path || "#"}>
                            <div
                              className={cn(
                                "flex items-center px-4 py-2 text-sm font-medium mx-2 rounded",
                                location.pathname === item.path
                                  ? "bg-[#D32F2F] text-white"
                                  : "text-white hover:bg-[#D32F2F] hover:text-white font-medium"
                              )}
                              hidden={
                                (!employee.is_head &&
                                  item.label === "Leave Mgt") ||
                                (!employee.is_head &&
                                  item.label === "Overtime Mgt")
                              }
                            >
                              {item.icon}
                              <span>{item.label}</span>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <>
                  <div className="px-4 mb-2">
                    <h3 className="text-xs font-semibold text-green-200 uppercase tracking-wider">
                      {section.section}
                    </h3>
                  </div>
                  <ul className="space-y-1">
                    {section.items.map((item) => (
                      <li key={item.path} hidden={!item.show}>
                        <Link to={item.path || "#"}>
                          <div
                            className={cn(
                              "flex items-center px-4 py-2 text-sm font-medium mx-2 rounded",
                              location.pathname === item.path
                                ? "bg-[#D32F2F] text-white"
                                : "text-green-100 hover:bg-[#D32F2F] hover:text-white"
                            )}
                          >
                            {item.icon}
                            <span>{item.label}</span>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ))}

          {/* Employee Portal Items (if employee exists) */}
          {employee && navItems.length > 0 && (
            <div className="mb-6">
              <div className="px-4 mb-2">
              
              </div>
              <ul className="space-y-1">
                {navItems.map((item) => {
                  return (
                    <li key={item.path}>
                      <Link to={item.path || "#"}>
                        <div
                          className={cn(
                            "flex items-center px-4 py-2 text-sm font-medium mx-2 rounded",
                            location.pathname === item.path
                              ? "bg-[#D32F2F] text-white"
                              : "text-white hover:bg-[#D32F2F] hover:text-white"
                          )}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-[#D32F2F]">
          <Button
            variant="destructive"
            className="w-full flex items-center justify-center bg-[#D32F2F] font-extrabold hover:bg-[#D32F2F] border-0"
            onClick={logOutHandler}
            disabled={loggingOut}
          >
            {loggingOut ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="mr-2 h-4 w-4" />
            )}
            Logout
          </Button>
        </div>
      </div>
    </aside>
  );
}
