import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { App, Form, Input, Button, Card, Tabs, notification, Typography, List } from "antd";
import { KeyOutlined } from "@ant-design/icons";

import PageLayout from "../components/layout/PageLayout";
import {
  useEmployeeChangePasswordMutation,
  useEmployeeLogoutMutation,
} from "../../redux/features/employee-portal-api/authApi";
import { Shield } from "lucide-react";

const { Title, Paragraph } = Typography;

const ChangePasswordForm = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [notificationApi, contextHolder] = notification.useNotification();

  const [logout] = useEmployeeLogoutMutation();
  const [changePassword, { isLoading, isSuccess, error, data }] =
    useEmployeeChangePasswordMutation();

  const onFinish = async (values: any) => {
    await changePassword({
      old_password: values.currentPassword,
      new_password: values.newPassword,
    });
  };

  useEffect(() => {
    if (isSuccess) {
      notificationApi.success({
        message: "Password Changed Successfully",
        description: data?.message || "You will be logged out for security.",
        duration: 4,
        onClose: () => {
          logout({});
          form.resetFields();
          navigate("/employee");
        },
      });
    }
    if (error && 'data' in error) {
      const errorData = error.data as { error?: string };
      notificationApi.error({
        message: "Update Failed",
        description: errorData?.error || "An unknown error occurred. Please try again.",
      });
    }
  }, [isSuccess, error, data, navigate, form, logout, notificationApi]);

  return (
    <>
      {contextHolder}
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        autoComplete="off"
        style={{ maxWidth: 500 }}
      >
        <Form.Item
          name="currentPassword"
          label="Current Password"
          rules={[{ required: true, message: "Please enter your current password" }]}
        >
          <Input.Password placeholder="Enter your current password" />
        </Form.Item>

        <Form.Item
          name="newPassword"
          label="New Password"
          rules={[
            { required: true, message: "Please enter your new password" },
            { min: 6, message: "Password must be at least 6 characters long" },
          ]}
          hasFeedback
        >
          <Input.Password placeholder="Enter a new, strong password" />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Confirm New Password"
          dependencies={['newPassword']}
          hasFeedback
          rules={[
            { required: true, message: "Please confirm your new password" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error("The two passwords do not match!"));
              },
            }),
          ]}
        >
          <Input.Password placeholder="Confirm your new password" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" className="bg-[#99002E] hover:!bg-[#99001B]" htmlType="submit" loading={isLoading}>
            Update Password
          </Button>
        </Form.Item>
      </Form>
    </>
  );
};

// const SecuritySettings = () => {
//     const [notificationApi, contextHolder] = notification.useNotification();

//     const showFeatureNotAvailable = () => {
//         notificationApi.info({
//             message: "Feature Not Available",
//             description: "This security feature is coming soon.",
//         });
//     };

//     const securityOptions = [
//         {
//             title: "Two-Factor Authentication",
//             description: "Add an extra layer of security to your account.",
//             actionText: "Setup",
//         },
//         {
//             title: "Account Activity",
//             description: "View your recent login activity.",
//             actionText: "View",
//         },
//         {
//             title: "Active Sessions",
//             description: "Manage active sessions across your devices.",
//             actionText: "Manage",
//         },
//     ];

//     return (
//         <>
//             {contextHolder}
//             <List
//                 itemLayout="horizontal"
//                 dataSource={securityOptions}
//                 renderItem={(item) => (
//                     <List.Item
//                         actions={[<Button onClick={showFeatureNotAvailable}>{item.actionText}</Button>]}
//                     >
//                         <List.Item.Meta
//                             title={item.title}
//                             description={item.description}
//                         />
//                     </List.Item>
//                 )}
//             />
//         </>
//     );
// };


const SettingsPageContent = () => {
  const tabs = [
    {
      label: (
        <span>
          <KeyOutlined />
          Change Password
        </span>
      ),
      key: 'password',
      children: (
        <>
            <Title level={4}>Change Your Password</Title>
            <Paragraph type="secondary">
                Update your account password to keep your account secure. After a successful change, you will be logged out.
            </Paragraph>
            <ChangePasswordForm />
        </>
      ),
    },
    // {
    //   label: (
    //     <span>
    //       <Shield/>
    //       Security
    //     </span>
    //   ),
    //   key: 'security',
    //   children: (
    //     <>
    //         <Title level={4}>Security Settings</Title>
    //         <Paragraph type="secondary">
    //           Enhance your account's protection with additional security features.
    //         </Paragraph>
    //         <SecuritySettings />
    //     </>
    //   ),
    // },
  ];

  return (
    <PageLayout
      title="Settings"
      description="Manage your account settings and preferences"
    >
      <Card>
        <Tabs defaultActiveKey="password" items={tabs} />
      </Card>
    </PageLayout>
  );
};

export default function SettingsPage() {
    return (
        <App>
            <SettingsPageContent />
        </App>
    )
}