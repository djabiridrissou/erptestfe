import { useEffect, useState } from "react";
import {
  Card,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Row,
  Col,
  Statistic,
  Typography,
  Table,
  Tag,
  Space,
  App,
  message,
  List,
  Grid,
  Divider,
  Pagination,
} from "antd";
import { PlusOutlined, EditOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { Employee } from "../../types/employee";
import {
  useLeaveListQuery,
  useLeaveRequestMutation,
  useUpdateRequestMutation,
} from "../../../redux/features/employee-portal-api/leaveApi";
import { capitalizeFirstLetter } from "../../../utils/helperFunction";

interface Leave {
  id: string;
  leave_name: string;
  start_date: string;
  end_date: string;
  duration: number;
  status: "approved" | "rejected" | "pending";
  reason?: string;
  decision_note?: string;
}

interface LeaveSectionProps {
  employee: Employee;
}

const { Title, Text, Paragraph } = Typography;
const { useBreakpoint } = Grid;

const leaveTypes = [
  { value: "Annual Leave", label: "Annual Leave" },
  { value: "Sick Leave", label: "Sick Leave" },
  { value: "Maternity Leave", label: "Maternity Leave" },
  { value: "Paternity Leave", label: "Paternity Leave" },
  { value: "Study Leave", label: "Study Leave" },
  { value: "Compassionate Leave", label: "Compassionate Leave" },
];

const getStatusTag = (status: string) => {
  switch (status) {
    case "approved":
      return <Tag color="success">{capitalizeFirstLetter(status)}</Tag>;
    case "rejected":
      return <Tag color="error">{capitalizeFirstLetter(status)}</Tag>;
    case "pending":
    default:
      return <Tag color="processing">{capitalizeFirstLetter(status)}</Tag>;
  }
};

const LeaveForm = ({ open, onCancel, refetchLeaves, initialLeaveData }) => {
  const [form] = Form.useForm();
  const [messageApi] = message.useMessage();

  const [leaveApplicationMutation, { isLoading: isCreating }] =
    useLeaveRequestMutation();
  const [updateLeaveRequest, { isLoading: isUpdating }] =
    useUpdateRequestMutation();

  const isEditing = !!initialLeaveData;

  useEffect(() => {
    if (isEditing && initialLeaveData) {
      form.setFieldsValue({
        leave_type: initialLeaveData.leave_name,
        date_range: [
          dayjs(initialLeaveData.start_date),
          dayjs(initialLeaveData.end_date),
        ],
        duration: initialLeaveData.duration,
        reason: initialLeaveData.reason,
      });
    } else {
      form.resetFields();
    }
  }, [initialLeaveData, isEditing, form]);

  const handleDatesChange = (
    dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  ) => {
    if (dates && dates[0] && dates[1]) {
      const [start, end] = dates;
      const duration = end.diff(start, "day") + 1;
      form.setFieldsValue({ duration: duration > 0 ? duration : 1 });
    }
  };

  const handleSubmit = async (values) => {
    const payload = {
      name: values.leave_type,
      start: values.date_range[0].format("YYYY-MM-DD"),
      end: values.date_range[1].format("YYYY-MM-DD"),
      reason: values.reason,
    };

    try {
      if (isEditing) {
        await updateLeaveRequest({
          ...payload,
          leave_id: initialLeaveData.id,
        }).unwrap();
        messageApi.success("Leave request updated successfully!");
      } else {
        await leaveApplicationMutation(payload).unwrap();
        messageApi.success("Leave application submitted successfully!");
      }
      refetchLeaves();
      onCancel();
    } catch (err: any) {
      const errorMessage =
        err.data?.error ||
        "Failed to submit leave application. Please try again.";
      messageApi.error(errorMessage);
    }
  };

  return (
    <Modal
      open={open}
      title={isEditing ? "Edit Leave Request" : "Apply for Leave"}
      onCancel={onCancel}
      footer={null}
      destroyOnClose
    >
      <Paragraph type="secondary">
        Fill in the details below to submit your leave application.
      </Paragraph>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{ duration: 1 }}
      >
        <Form.Item
          name="leave_type"
          label="Leave Type"
          rules={[{ required: true, message: "Please select a leave type" }]}
        >
          <Select placeholder="Select leave type" options={leaveTypes} />
        </Form.Item>
        <Form.Item
          name="date_range"
          label="Start & End Date"
          rules={[
            { required: true, message: "Please select start and end dates" },
          ]}
        >
          <DatePicker.RangePicker
            style={{ width: "100%" }}
            onChange={handleDatesChange}
            disabledDate={(current) =>
              current && current < dayjs().startOf("day")
            }
          />
        </Form.Item>
        <Form.Item name="duration" label="Duration (days)">
          <Input type="number" min={1} readOnly />
        </Form.Item>
        <Form.Item name="reason" label="Reason (optional)">
          <Input.TextArea rows={3} placeholder="Enter reason for leave" />
        </Form.Item>
        <Form.Item style={{ textAlign: "right", marginBottom: 0 }}>
          <Space>
            <Button onClick={onCancel}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isCreating || isUpdating}
              className="bg-[#1F69B3] hover:!bg-[#0D47A1]"
            >
              {isEditing ? "Update Request" : "Submit Application"}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};

const LeaveSectionContent = ({ employee }: LeaveSectionProps) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);

  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const {
    isSuccess,
    data: leaveData,
    isLoading: isLoadingLeaves,
    refetch,
    error: leaveError,
  } = useLeaveListQuery(
    { page, limit },
    {
      refetchOnReconnect: true,
      refetchOnMountOrArgChange: true,
    }
  );

  const leaves: Leave[] = leaveData?.data.leaves || [];

  const totalCount = leaveData?.data?.totalCount || 0;

  const handlePaginationChange = (newPage: number, newPageSize: number) => {
    setPage(newPage);
    setLimit(newPageSize);
  };

  const handleEdit = (leave: Leave) => {
    setSelectedLeave(leave);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setSelectedLeave(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedLeave(null);
  };

  const columns = [
    {
      title: "#",
      key: "index",
      render: (_, record, index) => (page - 1) * limit + index + 1,
      width: 60,
    },
    { title: "Type", dataIndex: "leave_name", key: "leave_name" },
    {
      title: "Period",
      key: "period",
      render: (_, record: Leave) =>
        `${dayjs(record.start_date).format("MMM D, YYYY")} - ${dayjs(
          record.end_date
        ).format("MMM D, YYYY")}`,
      width: 220,
    },
    {
      title: "Duration",
      dataIndex: "duration",
      key: "duration",
      render: (days: number) => `${days} day${days > 1 ? "s" : ""}`,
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
      title: "Notes",
      dataIndex: "decision_note",
      key: "decision_note",
      ellipsis: true,
    },
    {
      title: "Actions",
      key: "actions",
      align: "center" as const,
      render: (_, record: Leave) =>
        record.status === "pending" && (
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
        ),
    },
  ];

  const renderMobileList = () => (
    <>
      <List
        loading={isLoadingLeaves}
        dataSource={leaves}
        renderItem={(item, index) => (
          <List.Item style={{ padding: "8px 0" }}>
            <Card bodyStyle={{ padding: "16px" }} style={{ width: "100%" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "12px",
                }}
              >
                {/* Left side with content */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "12px",
                  }}
                >
                  <Text
                    strong
                    style={{
                      fontSize: "16px",
                      color: "#888",
                      paddingTop: "4px",
                    }}
                  >
                    {index + 1}.
                  </Text>
                  <Space direction="vertical" size={2}>
                    <Text strong>{item.leave_name}</Text>
                    <Text type="secondary">{`${dayjs(item.start_date).format(
                      "MMM D, YY"
                    )} - ${dayjs(item.end_date).format("MMM D, YY")}`}</Text>
                    <Text>
                      {item.duration} day{item.duration > 1 ? "s" : ""}
                    </Text>
                  </Space>
                </div>

                {/* Right side with status and action */}
                <Space direction="vertical" align="end" size={8}>
                  {getStatusTag(item.status)}
                  {item.status === "pending" && (
                    <Button
                      type="text"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => handleEdit(item)}
                      style={{ color: "rgba(0, 0, 0, 0.45)" }}
                    />
                  )}
                </Space>
              </div>

              {(item.reason || item.decision_note) && (
                <Divider style={{ margin: "12px 0" }} />
              )}

              {item.reason && (
                <Paragraph
                  style={{ marginBottom: item.decision_note ? "8px" : "0" }}
                >
                  <Text strong>Reason: </Text>
                  <Text>{item.reason}</Text>
                </Paragraph>
              )}
              {item.decision_note && (
                <Paragraph style={{ margin: 0 }}>
                  <Text strong>Note: </Text>
                  <Text type="secondary" italic>
                    {item.decision_note}
                  </Text>
                </Paragraph>
              )}
            </Card>
          </List.Item>
        )}
        locale={{ emptyText: "No leave applications found." }}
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

  const renderDesktopTable = () => (
    <Table
      columns={columns}
      dataSource={leaves}
      loading={isLoadingLeaves}
      rowKey="id"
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
      scroll={{ x: 800 }}
      locale={{ emptyText: "No leave applications found." }}
    />
  );

  return (
    <Card>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>
            Leave Management
          </Title>
          <Text type="secondary">
            Apply for leave and track your leave history.
          </Text>
        </Col>
        <Col>
          <Button
            type="primary"
            className="bg-[#1F69B3] hover:!bg-[#0D47A1]"
            icon={<PlusOutlined />}
            onClick={handleAddNew}
          >
            Apply
          </Button>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Annual Entitlement"
              value={employee.allowable_leave_days}
              suffix="days"
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Remaining Days"
              value={employee.remaining_leave_days}
              suffix="days"
              valueStyle={{ color: "#3f8600" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Days Taken (Approved)"
              value={
                employee.allowable_leave_days - employee.remaining_leave_days
              }
              suffix="days"
              valueStyle={{ color: "#cf1322" }}
            />
          </Card>
        </Col>
      </Row>

      <Title level={5} style={{ marginBottom: 16 }}>
        Recent Leave Applications
      </Title>

      {isMobile ? renderMobileList() : renderDesktopTable()}

      <LeaveForm
        open={isModalOpen}
        onCancel={handleModalClose}
        refetchLeaves={refetch}
        initialLeaveData={selectedLeave}
      />
    </Card>
  );
};

export default function LeaveSection(props: LeaveSectionProps) {
  return (
    <App>
      <LeaveSectionContent {...props} />
    </App>
  );
}
