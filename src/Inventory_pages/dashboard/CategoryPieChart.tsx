import React from "react";
import { Card, Typography } from "antd";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import chroma from "chroma-js";

interface CategoryPieChartProps {
  data: { category: string; total: number }[];
}

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({ data }) => {
  const labels = data.map((item) => item.category);
  const series = data.map((item) => item.total);

  const options: ApexOptions = {
    chart: { type: "donut", height: 350 },
    labels: labels,
    colors: chroma
      .scale(["#1677ff", "#52c41a", "#faad14", "#eb2f96"])
      .mode("lch")
      .colors(data.length),
    legend: { position: "bottom" },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: { width: 200 },
          legend: { position: "bottom" },
        },
      },
    ],
    dataLabels: {
      formatter(val: any, opts: any): any {
        const name = opts.w.globals.labels[opts.seriesIndex];
        return [name, val.toFixed(1) + "%"];
      },
    },
  };

  return (
    <Card>
      <Typography.Title level={5}>Stock by Category</Typography.Title>
      <ReactApexChart
        options={options}
        series={series}
        type="donut"
        height={310}
      />
    </Card>
  );
};
