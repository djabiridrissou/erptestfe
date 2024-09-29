import React, { useState, useEffect } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css"; // Import the styles for the calendar
import { useAttendanceInfoQuery } from "../../../redux/features/employee-portal-api/authApi";

// Function to convert month index (0-based) to month name
const getMonthName = (monthIndex: number) => {
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return monthNames[monthIndex];
};

const HighlightedCalendar: React.FC = () => {
  const currentDate = new Date();
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(
    currentDate.getMonth()
  );
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [daysWithHours, setDaysWithHours] = useState<
    { day: number; hours: number }[]
  >([]);

  const selectedMonthName = getMonthName(selectedMonthIndex);
  const { data: attendanceData } = useAttendanceInfoQuery({
    month: selectedMonthName,
    year: selectedYear,
  });

  useEffect(() => {
    if (attendanceData?.data && attendanceData.data.length > 0) {
      const updatedDaysWithHours = attendanceData.data
        .map((hour: any, index: number) =>
          hour > 0 ? { day: index + 1, hours: hour } : null
        )
        .filter((entry: any) => entry !== null);
      setDaysWithHours(updatedDaysWithHours);
    } else {
      // Reset the state if there's no attendance data for the selected month
      setDaysWithHours([]);
    }
  }, [attendanceData]);

  const tileClassName = ({ date, view }: any) => {
    if (view === "month" && date.getMonth() === selectedMonthIndex) {
      const day = date.getDate();
      const dayEntry = daysWithHours.find((entry) => entry.day === day);
      if (dayEntry) {
        return "highlight"; // Highlight the day
      }
    }
    return null;
  };

  const getTileContent = ({ date }: { date: Date }) => {
    const day = date.getDate();
    const monthValue = date.getMonth() + 1;
    const yearValue = date.getFullYear();

    if (monthValue === selectedMonthIndex + 1 && yearValue === selectedYear) {
      const dayEntry = daysWithHours.find((entry) => entry.day === day);
      if (dayEntry) {
        return <div className="tile-content">{dayEntry.hours} hrs</div>;
      }
    }
    return null;
  };

  const handleActiveStartDateChange = ({ activeStartDate }: any) => {
    const newMonthIndex = activeStartDate.getMonth();
    const newYear = activeStartDate.getFullYear();
    setSelectedMonthIndex(newMonthIndex);
    setSelectedYear(newYear);
  };

  return (
    <div className="">
      <span className="font-bold text-xl max-sm:text-base">
        Work Hours and Attendance Overview
      </span>
      <Calendar
        tileContent={getTileContent}
        tileClassName={tileClassName}
        view="month"
        className="w-full mx-auto text-sm"
        onActiveStartDateChange={handleActiveStartDateChange}
        activeStartDate={new Date(selectedYear, selectedMonthIndex)}
      />
      <style>
        {`
          .highlight {
            background-color: #28a745 !important; /* Highlight color */
            color: white !important;
          }
          .tile-content {
            font-size: 12px;
            padding-top: 5px;
          }
        `}
      </style>
    </div>
  );
};

export default HighlightedCalendar;
