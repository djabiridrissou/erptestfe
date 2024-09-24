import { useReportsDashboardDataQuery } from "../redux/features/dashboard/dashboardApi";
import Loader from "./Loader";
import {
  useSsnitEmployerListQuery,
  useSsnitEmployeeListQuery,
} from "../redux/features/configurations/ssnitApi";

const DashboardSummarizedReports = ({ year, pay_month }: any) => {
  // const year = localStorage.getItem("year");
  // const pay_month = localStorage.getItem("pay_month");

  const { data: employerData, isLoading: isEmployerDataLoading } =
    useSsnitEmployerListQuery({});
  const { data: employeeData, isLoading: isEmployeeDataLoading } =
    useSsnitEmployeeListQuery({});

  const { data: reportsData, isLoading: reportLoading } =
    useReportsDashboardDataQuery({
      year,
      pay_month,
      // forecast: 0,
    });

  const tier_1_rate = employerData?.data[0]?.rate;
  const tier_2_rate = employeeData?.data[0]?.rate;

  if (reportLoading || isEmployeeDataLoading || isEmployerDataLoading) {
    return <Loader />;
  }

  return (
    <div>
      <section className="flex justify-between gap-3 pt-5 px-2 overflow-x-auto">
        <div className="w-[240px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
          <div className="flex flex-col gap-y-1">
            <span className="text-[12px] font-bold">Total Gross</span>
            <span>-</span>
            <span className="text-[14.4px]">
              GHS {reportsData?.data ? reportsData?.data?.totalGross : "0.00"}
            </span>
          </div>
        </div>
        <div className="w-[240px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
          <div className="flex flex-col gap-y-1">
            <span className="text-[12px] font-bold">Total Net</span>
            <span>-</span>
            <span className="text-[14.4px]">
              GHS {reportsData?.data ? reportsData?.data?.totalNet : "0.00"}
            </span>{" "}
          </div>
        </div>
        <div className="w-[240px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
          <div className="flex flex-col gap-y-1">
            <span
              className="text-[12px] font-bold"
              title="PAYE, bonus, overtime, and casual staff taxes"
            >
              Total Taxes
            </span>
            <span>-</span>
            <span className="text-[14.4px]">
              GHS {reportsData?.data ? reportsData?.data?.totalPaye : "0.00"}
            </span>{" "}
          </div>
        </div>
        <div className="w-[240px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
          <div className="flex flex-col gap-y-1">
            <span className="text-[12px] font-bold">Total Tier 1</span>
            <span>{tier_1_rate ? `(${tier_1_rate})` : "-"}</span>
            <span className="text-[14.4px]">
              GHS {reportsData?.data ? reportsData?.data?.totalTier1 : "0.00"}
            </span>
          </div>
        </div>
        <div className="w-[240px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
          <div className="flex flex-col gap-y-1">
            <span className="text-[12px] font-bold">Total Tier 2</span>
            <span>{tier_2_rate ? `(${tier_2_rate})` : "-"}</span>
            <span className="text-[14.4px]">
              GHS {reportsData?.data ? reportsData?.data?.totalTier2 : "0.00"}
            </span>
          </div>
        </div>
        <div className="w-[240px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm ml-2">
          <div className="flex flex-col gap-y-1">
            <span className="text-[12px] font-bold">Total Tier 3</span>
            <span>-</span>
            <span className="text-[14.4px]">
              GHS {reportsData?.data ? reportsData?.data?.totalTier3 : "0.00"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DashboardSummarizedReports;
