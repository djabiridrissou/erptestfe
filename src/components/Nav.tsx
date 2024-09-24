import { Link, useNavigate } from "react-router-dom";
import { Menu } from "@headlessui/react";
import { Dropdown, Space } from "antd";
import { FaSignInAlt, FaSignOutAlt, FaUserCog } from "react-icons/fa";
import { FaCaretDown } from "react-icons/fa6";
import { useLogoutMutation } from "../redux/features/auth/authApi";
import toast from "react-hot-toast";
import { useEffect } from "react";
import Loader from "./Loader";
import { RootState } from "../redux/store";
import { useSelector } from "react-redux";
import { MdOutlineNotificationsNone } from "react-icons/md";
import { useNotificationListQuery } from "../redux/features/users/notificationApi";
import { formatDistanceToNow } from "date-fns";

const Nav = ({ isDarkMode, setIsDarkMode }: any) => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const [logout, { data, isSuccess, isLoading, error }] = useLogoutMutation();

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

  const { data: notificationData, isLoading: notificationLoading } =
    useNotificationListQuery({});

  console.log(notificationData);

  if (isLoading) {
    return <Loader />;
  }

  if (notificationLoading) {
    return <Loader />;
  }

  return (
    <nav className="header-nav ms-auto mr-4 text-primary-black dark:text-white">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-4 mr-5">
          <Menu as="div" className="relative">
            <Menu.Button className="relative focus:outline-none">
              <MdOutlineNotificationsNone size={30} />
              <span className="absolute text-[12px] bg-red-600 text-white top-0 right-0 w-5 h-5 rounded-full flex items-center justify-center">
                {notificationData && notificationData.data.unread?.length}
              </span>
            </Menu.Button>
            <Menu.Items className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-md shadow-lg z-50 p-2">
              <div className="p-2 border-b border-gray-200">
                <span className="font-semibold">Notifications</span>
              </div>
              <ul className="max-h-60 overflow-y-auto">
                {notificationData?.data?.unread
                  ?.slice(0, 15)
                  .map((notification) => (
                    <Menu.Item key={notification._id}>
                      {({ active }) => (
                        <li
                          className={`p-2 ${
                            active ? "bg-gray-100" : ""
                          } cursor-pointer`}
                        >
                          <p className="font-semibold text-sm line-clamp-2">
                            {notification.message}
                          </p>
                          <span className="text-xs text-gray-500">
                            {formatDistanceToNow(
                              new Date(notification?.created_at),
                              { addSuffix: true }
                            )}
                          </span>
                        </li>
                      )}
                    </Menu.Item>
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
            </Menu.Items>
          </Menu>

          <Dropdown
            overlay={
              <ul className="w-48 bg-white border border-gray-200 rounded-md shadow-lg z-[9999]">
                <Link
                  to={""}
                  className="p-4 flex items-center hover:bg-gray-100 cursor-pointer"
                >
                  <Space>
                    <FaUserCog className="mr-2" />
                    <span>Edit Profile</span>
                  </Space>
                </Link>
                {user ? (
                  <li
                    className="p-4 flex items-center hover:bg-gray-100 cursor-pointer"
                    onClick={logOutHandler}
                  >
                    <Space>
                      <FaSignOutAlt className="mr-2" />
                      <span>Logout</span>
                    </Space>
                  </li>
                ) : (
                  <Link
                    to="/login"
                    className="p-4 flex items-center hover:bg-gray-100 cursor-pointer"
                  >
                    <Space>
                      <FaSignInAlt className="mr-2" />
                      <span>Login</span>
                    </Space>
                  </Link>
                )}
              </ul>
            }
          >
            <a
              className="ant-dropdown-link"
              onClick={(e) => e.preventDefault()}
            >
              <span className="flex justify-center items-center ">
                Hi, {user?.firstname}
                <FaCaretDown />
              </span>{" "}
            </a>
          </Dropdown>
        </div>
      </div>
    </nav>
  );
};

export default Nav;
