import React from 'react';
import { Card, Statistic, Typography } from 'antd';
import { formatNumber } from '../../utils/helperFunction'; // Assuming you still have this

interface SummaryCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  prefix?: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, icon, color, prefix }) => {
  return (
    <Card>
      <Statistic
        title={<Typography.Text type="secondary">{title}</Typography.Text>}
        value={value}
        precision={prefix ? 2 : 0}
        formatter={(val) => formatNumber(val.toString())}
        prefix={
          <span style={{ color, marginRight: 8, fontSize: 24 }}>
            {prefix || icon}
          </span>
        }
        valueStyle={{ color: '#333', fontWeight: 500 }}
      />
    </Card>
  );
};