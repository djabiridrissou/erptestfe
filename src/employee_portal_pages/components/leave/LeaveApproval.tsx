import { useEffect, useState } from "react";
import {
  App,
  Card,
  Button,
  Modal,
  Tag,
  Table,
  Space,
  Avatar,
  Typography,
  notification,
  Form,
  Input,
  Radio,
  Grid,
  List,
  Divider,
  Pagination,
} from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

import { Employee, EmployeeLeaveApproval } from "../../types/employee";
import {
  usePendingLeavesQuery,
  useLeaveDecisionMutation,
} from "../../../redux/features/employee-portal-api/leaveApi";
import { capitalizeFirstLetter } from "../../../utils/helperFunction";

const { Title, Paragraph, Text } = Typography;
const { useBreakpoint } = Grid;

interface LeaveApprovalProps {
  employee: Employee;
}

const getStatusTag = (status: string) => {
  return <Tag color="warning">{capitalizeFirstLetter(status)}</Tag>;
};

const LeaveApprovalContent = ({ employee }: LeaveApprovalProps) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selectedLeave, setSelectedLeave] = useState<
    EmployeeLeaveApproval | any
  >(null);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [notificationApi, contextHolder] = notification.useNotification();
  const [rejectForm] = Form.useForm();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const {
    data: pendingList,
    isLoading: pendingLoading,
    refetch,
  } = usePendingLeavesQuery(
    { page, limit },
    {
      refetchOnReconnect: true,
      refetchOnMountOrArgChange: true,
    }
  );

  const pendingLeaves: EmployeeLeaveApproval[] =
    pendingList?.data?.pending_leaves || [];
  const totalCount = pendingList?.data?.totalCount || 0;

  const handlePaginationChange = (newPage: number, newPageSize: number) => {
    setPage(newPage);
    setLimit(newPageSize);
  };

  const [leaveDecision, { isLoading: isDecisionLoading }] =
    useLeaveDecisionMutation();

  const handleApproveClick = (leave: EmployeeLeaveApproval) => {
    setSelectedLeave(leave);
    setIsApproveModalOpen(true);
  };

  const handleRejectClick = (leave: EmployeeLeaveApproval) => {
    setSelectedLeave(leave);
    setIsRejectModalOpen(true);
  };

  const handleApproveConfirm = async (values: { reduction: boolean }) => {
    if (!selectedLeave) return;
    setProcessingId(selectedLeave._id);
    await leaveDecision({
      leave_id: selectedLeave._id,
      status: "approve",
      reduction: values.reduction,
      // Pass other required fields if any
      reason: selectedLeave.reason,
      start: selectedLeave.start_date,
      end: selectedLeave.end_date,
      name: selectedLeave.leave_name,
      type: "paid",
    }).unwrap();
    setIsApproveModalOpen(false);
  };

  const handleRejectConfirm = async (values: { decision_note: string }) => {
    if (!selectedLeave) return;
    setProcessingId(selectedLeave._id);
    await leaveDecision({
      leave_id: selectedLeave._id,
      status: "reject",
      decision_note: values.decision_note,
      // Pass other required fields if any
      start: selectedLeave.start_date,
      end: selectedLeave.end_date,
      name: selectedLeave.leave_name,
      type: "paid",
    }).unwrap();
    setIsRejectModalOpen(false);
    rejectForm.resetFields();
  };

  useEffect(() => {
    if (!isDecisionLoading && processingId) {
      notificationApi.success({
        message: "Action Completed",
        description: "The leave request has been processed successfully.",
      });
      refetch();
      setProcessingId(null);
      setSelectedLeave(null);
    }
  }, [isDecisionLoading, processingId, refetch, notificationApi]);

  if (!employee.is_head) {
    return null;
  }

  const columns = [
    {
      title: "#",
      key: "index",
      render: (_, record, index) => (page - 1) * limit + index + 1,
      width: 60,
    },
    {
      title: "Employee",
      key: "employee",
      width: 220,
      render: (_, record: any) => (
        <Space>
          <Avatar>
            {(record.firstname?.[0] || "") + (record.lastname?.[0] || "?")}
          </Avatar>
          <div>
            <Text strong>{`${record.firstname} ${record.lastname}`}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: "12px" }}>
              ID: {record.staff_id}
            </Text>
          </div>
        </Space>
      ),
    },
    { title: "Type", dataIndex: "leave_name", key: "leave_name" },
    {
      title: "Period",
      key: "period",
      width: 220,
      render: (_, record: EmployeeLeaveApproval) =>
        `${dayjs(record.start_date).format("MMM D, YYYY")} - ${dayjs(
          record.end_date
        ).format("MMM D, YYYY")}`,
    },
    {
      title: "Duration",
      dataIndex: "duration",
      key: "duration",
      render: (days: number) => `${days} day${days !== 1 ? "s" : ""}`,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: getStatusTag,
    },
    {
      title: "Reason",
      dataIndex: "reason",
      key: "reason",
      ellipsis: true,
    },
    {
      title: "Actions",
      key: "actions",
      align: "center" as const,
      width: 220,
      render: (_, record: EmployeeLeaveApproval) => (
        <Space>
          <Button
            type="primary"
            ghost
            icon={<CheckCircleOutlined />}
            size="small"
            onClick={() => handleApproveClick(record)}
            loading={isDecisionLoading && processingId === record._id}
          >
            Approve
          </Button>
          <Button
            danger
            ghost
            icon={<CloseCircleOutlined />}
            size="small"
            onClick={() => handleRejectClick(record)}
            loading={isDecisionLoading && processingId === record._id}
          >
            Reject
          </Button>
        </Space>
      ),
    },
  ];

  const renderDesktopView = () => (
    <Table
      columns={columns}
      dataSource={pendingLeaves}
      rowKey="_id"
      loading={pendingLoading}
      scroll={{ x: 800 }}
      pagination={{
        current: page,
        pageSize: limit,
        total: totalCount,
        onChange: handlePaginationChange,
        showSizeChanger: true,
        pageSizeOptions: ["10", "25", "50"],
        showTotal: (total, range) =>
          `${range[0]}-${range[1]} of ${total} items`,
      }}
      locale={{ emptyText: "No pending leave applications to approve." }}
    />
  );

  const renderMobileView = () => (
    <>
      <List
        loading={pendingLoading}
        dataSource={pendingLeaves}
        renderItem={(item: any) => (
          <List.Item>
            <Card style={{ width: "100%" }}>
              <Space
                align="start"
                style={{ width: "100%", justifyContent: "space-between" }}
              >
                <Space>
                  <Avatar size="large">
                    {(item.firstname?.[0] || "") + (item.lastname?.[0] || "?")}
                  </Avatar>
                  <Space direction="vertical" size={0}>
                    <Text strong>{`${item.firstname} ${item.lastname}`}</Text>
                    <Text type="secondary" style={{ fontSize: "12px" }}>
                      ID: {item.staff_id}
                    </Text>
                    <Text>{item.leave_name}</Text>
                  </Space>
                </Space>
                {getStatusTag(item.status)}
              </Space>
              <Divider style={{ margin: "12px 0" }} />
              <Space direction="vertical" style={{ width: "100%" }}>
                <Text>
                  <strong>Period: </strong>{" "}
                  {`${dayjs(item.start_date).format("MMM D")} - ${dayjs(
                    item.end_date
                  ).format("MMM D, YYYY")}`}
                </Text>
                <Text>
                  <strong>Duration: </strong>{" "}
                  {`${item.duration} day${item.duration !== 1 ? "s" : ""}`}
                </Text>
                {item.reason && (
                  <Text>
                    <strong>Reason: </strong>
                    {item.reason}
                  </Text>
                )}
              </Space>
              <Divider style={{ margin: "12px 0" }} />
              <Space style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button
                  danger
                  ghost
                  size="small"
                  icon={<CloseCircleOutlined />}
                  onClick={() => handleRejectClick(item)}
                  loading={isDecisionLoading && processingId === item._id}
                >
                  Reject
                </Button>
                <Button
                  type="primary"
                  ghost
                  size="small"
                  icon={<CheckCircleOutlined />}
                  onClick={() => handleApproveClick(item)}
                  loading={isDecisionLoading && processingId === item._id}
                >
                  Approve
                </Button>
              </Space>
            </Card>
          </List.Item>
        )}
        locale={{ emptyText: "No pending leave applications to approve." }}
      />
      {totalCount > 0 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: "16px",
          }}
        >
          <Pagination
            current={page}
            pageSize={limit}
            total={totalCount}
            onChange={handlePaginationChange}
            size="small"
          />
        </div>
      )}
    </>
  );

  return (
    <>
      {contextHolder}
      <Card>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "24px",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div>
            <Title level={4} style={{ margin: 0 }}>
              Leave Approvals
            </Title>
            <Paragraph type="secondary" style={{ margin: 0 }}>
              Review and manage leave requests from your team.
            </Paragraph>
          </div>
          {pendingList?.data?.totalCount > 0 && (
            <Tag icon={<InfoCircleOutlined />} color="warning">
              {pendingList.data.totalCount} Pending Approval
              {pendingList.data.totalCount !== 1 ? "s" : ""}
            </Tag>
          )}
        </div>

        <div style={{ padding: "0 24px 24px" }}>
          {isMobile ? renderMobileView() : renderDesktopView()}
        </div>
      </Card>

      {/* Approval Modal */}
      <Modal
        title="Confirm Leave Approval"
        open={isApproveModalOpen}
        onCancel={() => setIsApproveModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Paragraph>
          Should this leave reduce the employee's remaining leave days?
        </Paragraph>
        <Form
          onFinish={handleApproveConfirm}
          initialValues={{ reduction: true }}
        >
          <Form.Item name="reduction">
            <Radio.Group>
              <Radio value={true}>Yes, reduce leave days</Radio>
              <Radio value={false}>No, do not reduce leave days</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item style={{ textAlign: "right", marginBottom: 0 }}>
            <Space>
              <Button onClick={() => setIsApproveModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="primary"
                className="bg-[#1F69B3] hover:!bg-[#0D47A1]"
                htmlType="submit"
                loading={isDecisionLoading}
              >
                Confirm Approval
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Rejection Modal */}
      <Modal
        title="Reject Leave Application"
        open={isRejectModalOpen}
        onCancel={() => setIsRejectModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Paragraph>
          Please provide a reason for rejecting this leave application. This
          note will be visible to the employee.
        </Paragraph>
        <Form
          form={rejectForm}
          onFinish={handleRejectConfirm}
          layout="vertical"
        >
          <Form.Item
            name="decision_note"
            label="Reason for Rejection"
            rules={[
              {
                required: true,
                message: "A reason for rejection is required.",
              },
            ]}
          >
            <Input.TextArea
              rows={3}
              placeholder="e.g., Critical project deadline, insufficient staffing..."
            />
          </Form.Item>
          <Form.Item style={{ textAlign: "right", marginBottom: 0 }}>
            <Space>
              <Button onClick={() => setIsRejectModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="primary"
                danger
                htmlType="submit"
                loading={isDecisionLoading}
              >
                Confirm Rejection
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default function LeaveApproval(props: LeaveApprovalProps) {
  return (
    <App>
      <LeaveApprovalContent {...props} />
    </App>
  );
}
