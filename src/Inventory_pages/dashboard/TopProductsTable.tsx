import React from 'react';
import { Card, Typography, Table } from 'antd';
import type { TableProps } from 'antd';

interface TopProductsTableProps {
  title: string;
  data: any[];
  columns: TableProps<any>['columns'];
}

export const TopProductsTable: React.FC<TopProductsTableProps> = ({ title, data, columns }) => {
  return (
    <Card title={<Typography.Title level={5}>{title}</Typography.Title>}>
      <Table
        dataSource={data}
        columns={columns}
        pagination={false}
        size="small"
        rowKey={(record, index) => record.id || record.productName || index} // Ensure a stable key
      />
    </Card>
  );
};