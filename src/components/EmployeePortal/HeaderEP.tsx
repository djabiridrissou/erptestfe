import { Layout, theme } from "antd";
import {
  FaCaretDown,
  FaRegCalendarAlt,
  FaSignOutAlt,
  FaUserCog,
} from "react-icons/fa";
import {
  MdAvTimer,
  MdManageHistory,
  MdOutlineInventory,
  MdOutlineNotificationsNone,
  MdOutlinePassword,
} from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import { Dropdown, Space } from "antd";
const { Header } = Layout;
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { useEmployeeNotificationListQuery } from "../../redux/features/employee-portal-api/notificationApi";
import Loader from "../Loader";
import toast from "react-hot-toast";
import { useEffect } from "react";
import { useEmployeeLogoutMutation } from "../../redux/features/employee-portal-api/authApi";
import { TfiEmail } from "react-icons/tfi";
import { useAllTimelineMessagesQuery } from "../../redux/features/employee-portal-api/projects";

const HeaderEP = ({ changPsd, setChangePsd }: any) => {
  const navigate = useNavigate();
  const { employee } = useSelector((state: RootState) => state.employee_auth);

  // const { data: inboxData } = useAllTimelineMessagesQuery({
  //   category: "inbox",
  //   page: 1,
  //   limit: 1,
  // });

  const [logout, { data, isSuccess, error }] = useEmployeeLogoutMutation();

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
        toast.success(data?.message, { duration: 5000 });
        navigate("/employee");
      } catch (error) {
        console.log(error);
      }
    }
  }, [isSuccess, error]);
  const { data: notificationData, isLoading: notificationLoading } =
    useEmployeeNotificationListQuery({});

  const {
    token: { colorBgContainer },
  } = theme.useToken();

  if (notificationLoading) {
    return <Loader />;
  }

  return (
    <div>
      <Header
        style={{ padding: 0, background: colorBgContainer }}
        className="mb-2 bg-gray-900 z-[999999]"
      >
        <nav className="border w-full fixed top-0 left-0 right-0 h-[70px] bg-gray-900">
          <div className="flex justify-between items-center px-4 lg:px-8">
            <Link to={"/employee-portal"}>
              <img
                src="/images/jodi-logo-no-bg.png"
                alt="jodi-logo"
                className="w-[80px] md:w-[100px]" // Smaller width for mobile, larger for larger screens
              />
            </Link>

            {/* <div className="text-white">
              <Link to={"/employee-portal/leave-history"}>My leaves</Link>
            </div>

            <div className="text-white">
              <Link to={"/employee-portal/leave-history"}>My leaves</Link>
            </div> */}

            <div className="flex items-center gap-4 mr-5">
              {/* <Link
                to={"/employee-portal/messages"}
                className="text-white relative mr-3"
              >
                <TfiEmail className="text-[24px] md:text-[30px]" />
                <span className="absolute text-[10px] md:text-[12px] bg-red-600 text-white top-0 -right-2 w-4 h-4 md:w-5 md:h-5 rounded-full flex items-center justify-center">
                  {inboxData?.unreadMessagesCount || 0}
                </span>
              </Link> */}
              <Link
                to={"/employee-portal/notifications"}
                className="text-white relative"
              >
                <MdOutlineNotificationsNone className="text-[24px] md:text-[30px]" />
                <span className="absolute text-[10px] md:text-[12px] bg-red-600 text-white top-0 right-0 w-4 h-4 md:w-5 md:h-5 rounded-full flex items-center justify-center">
                  {notificationData && notificationData.data.unread?.length}
                </span>
              </Link>
              <Dropdown
                overlay={
                  <ul className="w-40 md:w-60 bg-white border border-gray-200 rounded-md shadow-lg z-[9999] space-y-2.5">
                    <Link
                      to={"/employee-portal/overtime"}
                      className="p-2 md:p-4 flex items-center hover:bg-gray-100 cursor-pointer"
                    >
                      <Space>
                        <MdAvTimer className="mr-2 text-xl" />
                        <span>Overtime</span>
                      </Space>
                    </Link>
                    {employee && employee.is_head && (
                      <Link
                        to={"/employee-portal/pending-overtime"}
                        className="p-2 md:p-4 flex items-center hover:bg-gray-100 cursor-pointer"
                      >
                        <Space>
                          <MdManageHistory className="mr-2 text-xl" />
                          <span>Overtime Mgt</span>
                        </Space>
                      </Link>
                    )}
                    <Link
                      to={"/employee-portal/leave-history"}
                      className="p-2 md:p-4 flex items-center hover:bg-gray-100 cursor-pointer"
                    >
                      <Space>
                        <FaRegCalendarAlt className="mr-2" />
                        <span>My leaves</span>
                      </Space>
                    </Link>
                    {employee && employee.is_head && (
                      <Link
                        to={"/employee-portal/pending-leaves"}
                        className="p-2 md:p-4 flex items-center hover:bg-gray-100 cursor-pointer"
                      >
                        <Space>
                          <FaRegCalendarAlt className="mr-2" />
                          <span>Leave Mgt</span>
                        </Space>
                      </Link>
                    )}

                    <Link
                      to={"/employee-portal/projects"}
                      className="p-2 md:p-4 flex items-center hover:bg-gray-100 cursor-pointer"
                    >
                      <Space>
                        <MdOutlineInventory className="mr-2 text-xl" />
                        <span>Projects</span>
                      </Space>
                    </Link>
                    <li
                      className="p-2 md:p-4 flex items-center hover:bg-gray-100 cursor-pointer"
                      onClick={() => setChangePsd(true)}
                    >
                      <MdOutlinePassword className="mr-2" />
                      Change Password
                    </li>
                    <li
                      className="p-2 md:p-4 flex items-center hover:bg-gray-100 cursor-pointer"
                      onClick={logOutHandler}
                    >
                      <Space>
                        <FaSignOutAlt className="mr-2" />
                        <span>Logout</span>
                      </Space>
                    </li>
                  </ul>
                }
              >
                <a
                  className="ant-dropdown-link"
                  onClick={(e) => e.preventDefault()}
                >
                  <span className="flex justify-center items-center text-[#fff]">
                    Hi, {employee?.firstname}
                    <FaCaretDown />
                  </span>{" "}
                </a>
              </Dropdown>
            </div>
          </div>
        </nav>
      </Header>
    </div>
  );
};

export default HeaderEP;
