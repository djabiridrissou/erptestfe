import React from 'react';
import { Card, Typography } from 'antd';
import ReactApexChart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';

interface MonthlyTrendsChartProps {
  data: { month: number; year: number; totalQuantity: number }[];
}

export const MonthlyTrendsChart: React.FC<MonthlyTrendsChartProps> = ({ data }) => {
  const options: ApexOptions = {
    chart: {
      type: 'area',
      height: 350,
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 3 },
    xaxis: {
      categories: data.map(item => `${item.month}/${item.year}`),
      labels: { style: { colors: '#8c8c8c' } },
    },
    yaxis: {
      labels: { style: { colors: '#8c8c8c' } },
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.7,
        opacityTo: 0.1,
        stops: [0, 90, 100],
      },
    },
    tooltip: { theme: 'light' },
    grid: { borderColor: '#f0f0f0', strokeDashArray: 4 },
  };

  const series = [{ name: 'Total Quantity', data: data.map(item => item.totalQuantity) }];

  return (
    <Card>
      <Typography.Title level={5}>Monthly Stock Trends</Typography.Title>
      <ReactApexChart options={options} series={series} type="area" height={310} />
    </Card>
  );
};