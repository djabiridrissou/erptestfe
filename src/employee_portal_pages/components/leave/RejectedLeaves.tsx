import { useState } from "react";
import {
  Card,
  Table,
  Tag,
  Avatar,
  Typography,
  Space,
  Grid,
  List,
  Pagination,
  Divider,
} from "antd";
import type { TableProps } from "antd";
import { CloseCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

import { Employee, EmployeeLeaveApproval } from "../../types/employee";
import { useRejectedLeavesQuery } from "../../../redux/features/employee-portal-api/leaveApi";
import { capitalizeFirstLetter } from "../../../utils/helperFunction";

const { Title, Paragraph, Text } = Typography;
const { useBreakpoint } = Grid;

interface RejectedLeavesProps {
  employee: Employee;
}

const getStatusTag = (status: string) => {
  return <Tag color="error">{capitalizeFirstLetter(status)}</Tag>;
};

export default function RejectedLeaves({ employee }: RejectedLeavesProps) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const { data: rejectedList, isLoading: isLoadingLeaves } =
    useRejectedLeavesQuery(
      { page, limit },
      {
        refetchOnReconnect: true,
        refetchOnFocus: true,
        refetchOnMountOrArgChange: true,
      }
    );

  const rejectedLeaves: EmployeeLeaveApproval[] =
    rejectedList?.data?.rejected_leaves || [];
  const totalCount = rejectedList?.data?.totalCount || 0;

  const handlePaginationChange = (newPage: number, newPageSize: number) => {
    setPage(newPage);
    setLimit(newPageSize);
  };

  const columns: TableProps<EmployeeLeaveApproval>["columns"] = [
    {
      title: "#",
      key: "index",
      render: (_, record, index) => index + 1,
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
      render: (_, record) =>
        `${dayjs(record.start_date).format("MMM D, YYYY")} - ${dayjs(
          record.end_date
        ).format("MMM D, YYYY")}`,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: getStatusTag,
    },
    {
      title: "Decision Note",
      dataIndex: "decision_note",
      key: "decision_note",
      ellipsis: true,
    },
  ];

  if (!employee.is_head) {
    return null;
  }

  const renderDesktopView = () => (
    <Table
      columns={columns}
      dataSource={rejectedLeaves}
      rowKey="_id"
      loading={isLoadingLeaves}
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
      locale={{ emptyText: "No rejected leave applications found." }}
    />
  );

  const renderMobileView = () => (
    <>
      <List
        loading={isLoadingLeaves}
        dataSource={rejectedLeaves}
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
                {item.decision_note && (
                  <Text>
                    <strong>Reason for Rejection: </strong>
                    {item.decision_note}
                  </Text>
                )}
              </Space>
            </Card>
          </List.Item>
        )}
        locale={{ emptyText: "No rejected leave applications found." }}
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
            Rejected Leave History
          </Title>
          <Paragraph type="secondary" style={{ margin: 0 }}>
            A log of all leave requests that have been rejected.
          </Paragraph>
        </div>
        {totalCount > 0 && (
          <Tag icon={<CloseCircleOutlined />} color="error">
            {totalCount} Rejected Request{totalCount !== 1 ? "s" : ""}
          </Tag>
        )}
      </div>

      <div style={{ padding: "0 24px 24px" }}>
        {isMobile ? renderMobileView() : renderDesktopView()}
      </div>
    </Card>
  );
}
