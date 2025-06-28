import { Link, useNavigate } from "react-router-dom";
import { Menu, MenuItems, MenuItem, MenuButton } from "@headlessui/react";
import { Dropdown, Menu as AntdMenu } from "antd";
import { FaSignInAlt, FaSignOutAlt } from "react-icons/fa";
import { FaCaretDown } from "react-icons/fa6";
import { useLogoutMutation } from "../redux/features/auth/authApi";
import toast from "react-hot-toast";
import { useEffect } from "react";
import { RootState } from "../redux/store";
import { useSelector } from "react-redux";
import { MdOutlineAdminPanelSettings, MdOutlineNotificationsNone, MdOutlinePassword } from "react-icons/md";
import { useNotificationListQuery } from "../redux/features/users/notificationApi";
import { formatDistanceToNow } from "date-fns";

const Nav = ({ changPsd, setChangePsd }: any) => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth) as any;

  console.log("user",user)

  const [logout, { data, isSuccess, error }] = useLogoutMutation();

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
        console.log(data);
        toast.success(data?.message, { duration: 5000 });
        navigate("/login", { replace: true });
      } catch (error) {
        console.log(error);
      }
    }
  }, [isSuccess, error]);

  const { data: notificationData } = useNotificationListQuery({});

  const menuItems = [
    {
      key: "editProfile",
      label: (
        <button
          className="flex items-center cursor-pointer mb-2.5 w-60"
          onClick={() => setChangePsd(true)}
        >
          <MdOutlinePassword className="mr-2" />
          Change Password
        </button>
      ),
    },
    user
      ? {
          key: "logout",
          label: (
            <div
              className="flex items-center cursor-pointer mb-2.5"
              onClick={logOutHandler}
            >
              <FaSignOutAlt className="mr-2" />
              Logout
            </div>
          ),
        }
      : {
          key: "login",
          label: (
            <Link to="/login" className="flex items-center py-1">
              <FaSignInAlt className="mr-2" />
              Login
            </Link>
          ),
        },
  ];

  const menu: any = <AntdMenu items={menuItems} />;

  return (
    <>
      <nav className="header-nav ms-auto mr-4 text-primary-black dark:text-white">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-8 mr-5">
            {/* timelines notifications */}
            <Menu as="div" className="relative">
              <MenuButton className="relative focus:outline-none">
                <MdOutlineNotificationsNone size={30} />
                <span className="absolute text-[12px] bg-red-600 text-white top-0 right-0 w-5 h-5 rounded-full flex items-center justify-center">
                  {notificationData && notificationData.data.unread?.length}
                </span>
              </MenuButton>
              <MenuItems className="absolute right-0 mt-2 w-80 max-md:w-72 bg-white border border-gray-200 rounded-md shadow-lg z-50 p-2">
                <div className="p-2 border-b border-gray-200">
                  <span className="font-semibold">Notifications</span>
                </div>
                <ul className="table-wrapper max-h-60 overflow-y-auto">
                  {notificationData?.data?.unread
                    ?.slice(0, 10)
                    .map((notification) => (
                      <MenuItem key={notification._id}>
                        {({ active }) => (
                          <li
                            className={`p-2 ${
                              active ? "bg-gray-100" : ""
                            } cursor-pointer border-b`}
                          >
                            <p className="font-semibold text-sm line-clamp-2">
                              {notification.message}
                            </p>
                            <span className="text-xs text-black">
                              {formatDistanceToNow(
                                new Date(notification?.created_at),
                                { addSuffix: true }
                              )}
                            </span>
                          </li>
                        )}
                      </MenuItem>
                    ))}
                </ul>
                <div className="p-2 border-t border-gray-200 text-center">
                  <Link
                    to="/notifications"
                    className="text-blue-500 text-sm hover:underline"
                  >
                    View All Notifications
                  </Link>
                </div>
              </MenuItems>
            </Menu>

            <Link
              to="/employee"
              className="flex items-center gap-2 text-sm font-medium text-primary-black dark:text-white hover:text-blue-600 transition"
              title="Go to Staff Portal"
              hidden={!user.ref_staff}
            >
              <MdOutlineAdminPanelSettings size={24} />
              <span className="hidden md:inline">My Staff Portal</span>
            </Link>

            <Dropdown overlay={menu}>
              <a
                className="ant-dropdown-link cursor-pointer"
                onClick={(e) => e.preventDefault()}
              >
                <span className="flex justify-center items-center">
                  Hi, {user?.firstname}
                  <FaCaretDown />
                </span>
              </a>
            </Dropdown>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Nav;
