import { FaLandmarkFlag, FaRankingStar, FaMoneyBills } from "react-icons/fa6";
import { AiFillBank } from "react-icons/ai";
import { FaRestroom, FaUserFriends } from "react-icons/fa";
import { RiCommunityFill } from "react-icons/ri";
import { HiBuildingStorefront } from "react-icons/hi2";
import { FaUsersGear } from "react-icons/fa6";
import { PageTitle } from "../utils/PageTitle";
import { useDashboardDataQuery } from "../redux/features/dashboard/dashboardApi";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { Link } from "react-router-dom";
import ApexCharts from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import DashboardSummarizedReports from "../components/DashboardSummarizedReports";
import ExpiredTrainings from "../components/ExpiredTrainings";
import { useState } from "react";
import { styles } from "../styles";
import { useEmployeesOnLeaveQuery } from "../redux/features/employee/employeeApi";


const getCurrentMonth = () => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
  return `${year}-${month}`;
};

var colorPalette = [
  "#01BFD6",
  "#5564BE",
  "#F7A600",
  "#EDCD24",
  "#F74F58",
  "#c05bba",
  "#88a364",
  "#c6ec6d",
  "#0a6ea5",
  "#567857",
  "#0c3aa4",
  "#75a8d5",
  "#2fdf99",
  "#1f9e1e",
  "#349701",
  "#57adc2",
  "#2564d1",
  "#387367",
  "#b713ae",
  "#316ea8",
  "#b54690",
  "#d2e92f",
  "#36d9b5",
  "#ebd348",
  "#149c07",
  "#d7a475",
  "#72ffa1",
  "#f751a9",
  "#3051e8",
  "#5810af",
  "#00D8B6",
  "#008FFB",
  "#FEB019",
  "#FF4560",
  "#775DD0",
  "#90b1e7",
  "#33d6d1",
  "#868426",
  "#eee75b",
  "#f9f9f9",
  "#16eecc",
  "#130e6f",
  "#e90c7f",
  "#e9cf33",
  "#48fd83",
  "#250be1",
  "#29e664",
  "#9a35c7",
];

const Dashboard = () => {
  PageTitle("Dashboard | Agro-Business");

  // const year = localStorage.getItem("year");
  // const pay_month = localStorage.getItem("pay_month");

  const { data: employeesOnLeave } = useEmployeesOnLeaveQuery({
    page: 1,
    limit: 3,
    sortOrder: "asc",
    searchTerm: "",
  });

  const { data, isLoading } = useDashboardDataQuery({});

  const { privileges } = useSelector((state: RootState) => state.auth);

  const polarOptions: ApexOptions = {
    series: data?.polarDataSet?.series,
    labels: data?.polarDataSet?.labels,
    chart: {
      type: "polarArea",
      width: "100%",
      height: 370,
    },
    legend: {
      position: "bottom",
    },
    dataLabels: {
      enabled: true,
    },
    title: {
      text: "Production Output Distribution",
      style: {
        fontSize: "16px",
        fontWeight: "default",
        color: "#78909c",
      },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: "100%",
          },
          legend: {
            position: "bottom",
          },
        },
      },
    ],
    colors: colorPalette,
  };

  const donutOptions = {
    series: data?.donutDataSet?.series || [1],
    labels: data?.donutDataSet?.labels?.map((label) => label ?? "Unknown") || [
      "No data",
    ],
    chart: {
      width: "100%",
      height: 400,
    },
    plotOptions: {
      pie: {
        customScale: 0.9,
        donut: {
          size: "72%",
          background: "transparent",
          labels: {
            show: true,
          },
        },
      },
    },
    title: {
      text: "Sales by Product Category",
      style: {
        fontSize: "16px",
        fontWeight: "default",
        color: "#78909c",
      },
    },
    responsive: [
      {
        breakpoint: 500,
        options: {
          chart: {
            width: "100%",
          },
          legend: {
            position: "bottom",
          },
        },
      },
    ],
    colors: colorPalette,
  };

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  let monthYear = selectedMonth.split("-");
  let year = localStorage.getItem("year") || monthYear[0];
  let month = localStorage.getItem("pay_month") || "March";
  let monthNo = monthYear[1];

  if (monthNo == "01") {
    month = "January";
  }
  if (monthNo == "02") {
    month = "February";
  }
  if (monthNo == "03") {
    month = "March";
  }
  if (monthNo == "04") {
    month = "April";
  }
  if (monthNo == "05") {
    month = "May";
  }
  if (monthNo == "06") {
    month = "June";
  }
  if (monthNo == "07") {
    month = "July";
  }
  if (monthNo == "08") {
    month = "August";
  }
  if (monthNo == "09") {
    month = "September";
  }
  if (monthNo == "10") {
    month = "October";
  }
  if (monthNo == "11") {
    month = "November";
  }
  if (monthNo == "12") {
    month = "December";
  }

  const handleDateChange = (e: any) => {
    setSelectedMonth(e.target.value);
  };

  //assign privileges
  const hasHRAccess = privileges?.includes("HR_ACCESS");
  const hasEntitiesAccess = privileges?.includes("HR_ENTITIES");
  const hasRankAccess = privileges?.includes("HR_RANK");
  const hasBankAccess = privileges?.includes("HR_BANK");
  const hasEmployeeAccess = privileges?.includes("HR_EMPLOYEE");
  const userAdmin = privileges?.includes("SETTINGS_USER_MANAGEMENT");
  const hasLeaveAccess = privileges?.includes("HR_LEAVE");

  const hasPayrollAccess = privileges?.includes("PAYROLL_ACCESS");
  const hasPayrollConfigAccess = privileges?.includes("PAYROLL_CONFIGURATION");

  return (
    <>
      {hasPayrollAccess && (
        <>
          <div className="flex items-center justify-center py-1 gap-2 bg-gray-50 border">
          {/*   <span className="max-md:hidden text-[#1F69B3] font-bold">
              Select Period to View Business Summary
            </span>
            <input
              type="month"
              id="month"
              className={`${styles.period_date_input}`}
              value={selectedMonth}
              onChange={handleDateChange}
            /> */}
          </div>
          <DashboardSummarizedReports year={year} pay_month={month} />
        </>
      )}

      <section className="mt-8 grid grid-cols-2 gap-[20px] md:grid-cols-3 md:gap-[25px] lg:grid-cols-4 lg:gap-[25px] xl:grid-cols-4 xl:gap-[30px]">
        <Link
          to={"/entities"}
          className={`w-[303px] h-[150px] p-[24px] ${
            !hasEntitiesAccess && "hidden"
          }`}
        >
          <div className="flex flex-col justify-center items-center gap-[6px]">
            <span className="text-[12px] font-extrabold">
              <FaLandmarkFlag size={24} className="text-[#1F69B3]" />
            </span>
            <span className="text-[#1F69B3] text-[24px] font-semibold">
              {data ? data?.entities : "3"}
            </span>
            <span className="text-[15px]">Production Units</span>
          </div>
        </Link>

        {/* hidden (not displayed) */}
        <Link
          to={"/departments"}
          className={`w-[303px] h-[150px] p-[24px] hidden ${
            !hasHRAccess && "hidden"
          } `}
        >
          <div className="flex flex-col justify-center items-center gap-[6px]">
            <span className="text-[12px] font-extrabold">
              <FaLandmarkFlag size={24} className="text-[#727cf5]" />
            </span>
            <span className="text-[#727cf5] text-[24px] font-semibold">
              {data ? data?.departments : "0"}
            </span>
            <span className="text-[15px]">Departments</span>
          </div>
        </Link>

        {/* hidden (not displayed) */}
        <Link
          to={"/units"}
          className={`w-[303px] h-[150px] p-[24px] hidden ${
            !hasHRAccess && "hidden"
          } `}
        >
          <div className="flex flex-col justify-center items-center gap-[6px]">
            <span className="text-[12px] font-extrabold">
              <RiCommunityFill size={24} className="text-[#727cf5]" />
            </span>
            <span className="text-[#727cf5] text-[24px] font-semibold">
              {data ? data?.units : "0"}
            </span>
            <span className="text-[15px]">Units</span>
          </div>
        </Link>
        <Link
          to={"/banks"}
          className={`w-[303px] h-[150px] p-[24px] ${
            !(hasBankAccess || hasPayrollAccess) && "hidden"
          }`}
        >
          <div className="flex flex-col justify-center items-center gap-[6px]">
            <span className="text-[12px] font-extrabold">
              <AiFillBank size={24} className="text-[#1F69B3]" />
            </span>
            <span className="text-[#1F69B3] text-[24px] font-semibold">
              {data ? data?.banks : "12"}
            </span>
            <span className="text-[15px]">Suppliers</span>
          </div>
        </Link>
        <Link
          to={"/branches"}
          className={`w-[303px] h-[150px] p-[24px] ${
            !(hasBankAccess || hasPayrollAccess) && "hidden"
          }`}
        >
          <div className="flex flex-col justify-center items-center gap-[6px]">
            <span className="text-[12px] font-extrabold">
              <HiBuildingStorefront size={24} className="text-[#1F69B3]" />
            </span>
            <span className="text-[#1F69B3] text-[24px] font-semibold">
              {data ? data?.branches : "5"}
            </span>
            <span className="text-[15px]">Distribution Centers</span>
          </div>
        </Link>
        <Link
          to={"/ranks"}
          className={`w-[303px] h-[150px] p-[24px] ${
            !(hasRankAccess || hasPayrollAccess) && "hidden"
          }`}
        >
          <div className="flex flex-col justify-center items-center gap-[6px]">
            <span className="text-[12px] font-extrabold">
              <FaRankingStar size={24} className="text-[#1F69B3]" />
            </span>
            <span className="text-[#1F69B3] text-[24px] font-semibold">
              {data ? data?.grades : "8"}
            </span>
            <span className="text-[15px]">Product Categories</span>
          </div>
        </Link>
        <Link
          to={"/employees"}
          className={`w-[303px] h-[150px] p-[24px] hidden ${
            !hasEmployeeAccess && "hidden"
          } `}
        >
          <div className="flex flex-col justify-center items-center gap-[6px]">
            <span className="text-[12px] font-extrabold">
              <FaUserFriends size={24} className="text-[#1F69B3]" />
            </span>
            <span className="text-[#1F69B3] text-[24px] font-semibold">
              {data ? data?.employees : "0"}
            </span>
            <span className="text-[15px]">Staff</span>
          </div>
        </Link>
        <Link
          to={"/employees-on-leave"}
          className={`w-[303px] h-[150px] p-[24px] hidden ${
            !hasLeaveAccess && "hidden"
          } `}
        >
          <div className="flex flex-col justify-center items-center gap-[6px]">
            <span className="text-[12px] font-extrabold">
              <FaRestroom size={24} className="text-[#1F69B3]" />
            </span>
            <span className="text-[#1F69B3] text-[24px] font-semibold">
              {employeesOnLeave ? employeesOnLeave?.totalCount : "0"}
            </span>
            <span className="text-[15px]">Inactive Staff</span>
          </div>
        </Link>
        <Link
          to={`/payroll-monetary`}
          className={`w-[303px] h-[150px] p-[24px] hidden ${
            !hasPayrollConfigAccess && "hidden"
          } `}
        >
          <div className="flex flex-col justify-center items-center gap-[6px]">
            <span className="text-[12px] font-extrabold">
              <FaMoneyBills size={24} className="text-[#1F69B3]" />
            </span>
            <span className="text-[#1F69B3] text-[24px] font-semibold">
              {data ? data?.pme : "0"}
            </span>
            <span className="text-[15px]">Financial Records</span>
          </div>
        </Link>
        <Link
          to={"/users"}
          className={`w-[303px] h-[150px] p-[24px] hidden ${!userAdmin && "hidden"} `}
        >
          <div className="flex flex-col justify-center items-center gap-[6px]">
            <span className="text-[12px] font-extrabold">
              <FaUsersGear size={24} className="text-[#1F69B3]" />
            </span>
            <span className="text-[#1F69B3] text-[24px] font-semibold">
              {data ? data?.users : "0"}
            </span>
            <span className="text-[15px]">Users</span>
          </div>
        </Link>
      </section>

      {data && (
        <section className="flex justify-between gap-3 max-md:block mt-5">
          <div className="md:w-1/2 md:h-[608p] max-md:mb-4">
            <ApexCharts
              options={polarOptions}
              series={polarOptions?.series}
              type="polarArea"
              height={350}
            />
          </div>
          <div className="md:w-1/2 md:h-[608p] max-md:mb-4">
            <ApexCharts
              options={donutOptions}
              series={donutOptions?.series}
              type="donut"
              height={350}
            />
          </div>
        </section>
      )}

      {hasHRAccess && (
        <section className="flex justify-between gap-3 max-md:block mt-5">
          <div className="md:w-1/2 max-md:mb-4">
            <ExpiredTrainings />
          </div>
        </section>
      )}
      <br />
      <br />

      {/* <ExpiredTrainings /> */}
    </>
  );
};

export default Dashboard;
