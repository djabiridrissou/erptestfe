import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { Dropdown, Button, Avatar, Badge, Space, Grid } from "antd";
import type { MenuProps } from "antd";
import {
  Bell,
  LogOut,
  KeyRound,
  Menu as MenuIcon,
  Timer,
  History,
  CalendarDays,
  CalendarCheck,
  FolderKanban,
} from "lucide-react";

import { RootState } from "../../../redux/store";
import { useEmployeeLogoutMutation } from "../../../redux/features/employee-portal-api/authApi";
import { useEmployeeNotificationListQuery } from "../../../redux/features/employee-portal-api/notificationApi";
import AttendanceCalendarModal from "../profile/AttendanceCalendarModal";

interface HeaderProps {
  toggleSidebar: () => void;
  setChangePsd: (isOpen: boolean) => void;
}

const { useBreakpoint } = Grid;

export default function Header({ toggleSidebar, setChangePsd }: HeaderProps) {
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const { employee } = useSelector((state: RootState) => state.employee_auth);
  const [isCalendarOpen, setCalendarOpen] = useState(false);

  const { data: notificationData } = useEmployeeNotificationListQuery({});
  const unreadCount = notificationData?.data?.unread?.length || 0;

  const [logout, { data, isSuccess, isLoading, error }] =
    useEmployeeLogoutMutation();

  const handleLogout = async () => {
    try {
      await logout({}).unwrap();
    } catch (err) {
      toast.error("Logout failed. Please try again later.");
    }
  };

  useEffect(() => {
    if (isSuccess && data?.message) {
      toast.success(data.message, { duration: 3000 });
      navigate("/employee");
    }
    if (error) {
      toast.error("An error occurred during logout.");
    }
  }, [isSuccess, error, data, navigate]);

  const menuItems: MenuProps["items"] | any = [
    {
      key: "overtime",
      icon: <Timer size={16} />,
      label: <Link to="/employee-portal/overtime">Overtime</Link>,
    },
    employee?.is_head
      ? {
          key: "overtime-mgt",
          icon: <History size={16} />,
          label: (
            <Link to="/employee-portal/pending-overtime">Overtime Mgt</Link>
          ),
        }
      : null,
    {
      key: "leaves",
      icon: <CalendarDays size={16} />,
      label: <Link to="/employee-portal/leave-history">My Leaves</Link>,
    },
    employee?.is_head
      ? {
          key: "leave-mgt",
          icon: <CalendarCheck size={16} />,
          label: <Link to="/employee-portal/pending-leaves">Leave Mgt</Link>,
        }
      : null,
    {
      key: "projects",
      icon: <FolderKanban size={16} />,
      label: <Link to="/employee-portal/projects">Projects</Link>,
    },
    { type: "divider" },
    // {
    //   key: "change-password",
    //   icon: <KeyRound size={16} />,
    //   label: "Change Password",
    //   onClick: () => setChangePsd(true),
    // },
    {
      key: "logout",
      icon: <LogOut size={16} />,
      label: isLoading ? "Logging out..." : "Logout",
      onClick: handleLogout,
      danger: true,
      disabled: isLoading,
    },
  ].filter((item) => item !== null);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#fff] border-b shadow-custom">
      <AttendanceCalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setCalendarOpen(false)}
      />
      <div className="flex h-16 items-center justify-between px-4 lg:px-6">
        {/* Left Side: Logo and Sidebar Toggle */}
        <div className="flex items-center gap-4">
          <Link to="/employee-portal" className="flex items-center gap-2">
            <img
              src="/images/jodi-logo.png"
              alt="logo"
              className="h-10 w-auto"
            />
          </Link>
          <Button
            type="text"
            icon={<MenuIcon className="h-6 w-6 text-black hover:text-white" />}
            onClick={toggleSidebar}
            className="hover:!bg-[#D32F2F]"
          />
        </div>

        {/* Right Side: Notifications and User Menu */}
        <Space size="middle">
          <button
            onClick={() => setCalendarOpen(true)}
            className="inline-flex items-center gap-3 rounded-xl bg-white px-6 py-2 font-semibold text-slate-800 shadow-lg ring-1 ring-slate-200 transition-all hover:bg-slate-50 hover:shadow-md active:scale-95"
          >
            <CalendarDays className="h-5 w-5 text-red-500" />
            <span className="max-sm:hidden">View Attendance Calendar</span>
          </button>
          <Link to="/employee-portal/notifications">
            <Badge count={unreadCount} size="small">
              <Button
                type="text"
                shape="circle"
                icon={<Bell className="h-5 w-5 text-black" />}
                className="hover:!bg-[#D32F2F]"
              />
            </Badge>
          </Link>

          <Dropdown
            menu={{ items: menuItems }}
            trigger={["click"]}
            placement="bottomRight"
          >
            <a onClick={(e) => e.preventDefault()}>
              <Space className="cursor-pointer p-2 rounded-md hover:bg-[#D32F2F]">
                <Avatar style={{ backgroundColor: "#660013" }}>
                  {employee?.firstname?.[0]?.toUpperCase() || "U"}
                </Avatar>
                {screens.md && (
                  <span className="text-sm font-medium text-black hover:text-white">
                    Hi, {employee?.firstname || "User"}
                  </span>
                )}
              </Space>
            </a>
          </Dropdown>
        </Space>
      </div>
    </header>
  );
}
