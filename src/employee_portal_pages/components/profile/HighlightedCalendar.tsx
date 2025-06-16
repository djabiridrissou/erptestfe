import React, { useState, useEffect, useMemo } from "react";
import Calendar from "react-calendar";
import { useAttendanceInfoQuery } from "../../../redux/features/employee-portal-api/authApi";
import { ChevronLeft, ChevronRight, Briefcase, CalendarCheck, Clock } from "lucide-react";
import "./AttendanceCalendar.css"; 

// --- Helper Data & Functions ---
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// --- Main Component ---
const AttendanceCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [daysWithHours, setDaysWithHours] = useState<{ day: number; hours: number }[]>([]);

  const selectedMonthName = MONTHS[currentDate.getMonth()];
  const selectedYear = currentDate.getFullYear();

  const { data: attendanceData, isLoading } = useAttendanceInfoQuery({
    month: selectedMonthName,
    year: selectedYear,
  });

  useEffect(() => {
    if (attendanceData?.data && Array.isArray(attendanceData.data)) {
      const updatedDaysWithHours = attendanceData.data
        .map((hours: number, index: number) => (hours > 0 ? { day: index + 1, hours } : null))
        .filter((entry): entry is { day: number; hours: number } => entry !== null);
      setDaysWithHours(updatedDaysWithHours);
    } else {
      setDaysWithHours([]);
    }
  }, [attendanceData]);

  // --- Tile Styling Logic ---
  const getTileColorClass = (hours: number): string => {
    if (hours >= 8) return 'work-heavy';
    if (hours >= 4) return 'work-medium';
    if (hours > 0) return 'work-light';
    return '';
  };

  const tileClassName = ({ date, view }: { date: Date, view: string }) => {
    if (view === "month" && date.getMonth() === currentDate.getMonth()) {
      const dayEntry = daysWithHours.find((entry) => entry.day === date.getDate());
      return dayEntry ? `work-day ${getTileColorClass(dayEntry.hours)}` : undefined;
    }
    return undefined;
  };

  const tileContent = ({ date, view }: { date: Date, view: string }) => {
    if (view === "month" && date.getMonth() === currentDate.getMonth()) {
        const dayEntry = daysWithHours.find((entry) => entry.day === date.getDate());
        if(dayEntry) {
            return <div className="tile-hours">{dayEntry.hours}h</div>;
        }
    }
    return null;
  };


  // --- New Navigation & Summary Logic ---
  
  // Generate a dynamic list of years for the dropdown
  const yearRange = useMemo(() => {
    const endYear = new Date().getFullYear() + 10;
    const startYear = endYear - 75; // Go back 75 years
    const years = [];
    for (let i = endYear; i >= startYear; i--) {
      years.push(i);
    }
    return years;
  }, []);
  
  // Handlers for dropdown selection
  const handleMonthSelect = (monthIndex: number) => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(monthIndex);
      return newDate;
    });
  };

  const handleYearSelect = (year: number) => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setFullYear(year);
      return newDate;
    });
  };

  const summaryStats = useMemo(() => {
    const totalHours = daysWithHours.reduce((sum, day) => sum + day.hours, 0);
    const totalDays = daysWithHours.length;
    const averageHours = totalDays > 0 ? (totalHours / totalDays).toFixed(1) : 0;
    return { totalHours, totalDays, averageHours };
  }, [daysWithHours]);

  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm p-6 font-sans">
      {/* Custom Header with Dropdowns */}
      <div className="flex items-center justify-between mb-4 max-sm:flex-col max-sm:gap-4">
        <div>
           <h2 className="text-xl font-bold text-slate-800">Attendance Overview</h2>
           <p className="text-sm text-slate-500 ">Monthly work hours and presence.</p>
        </div>
        <div className="flex items-center gap-2">
            {/* Previous Month Button */}
            <button
                onClick={() => setCurrentDate(d => new Date(d.setMonth(d.getMonth() - 1)))}
                className="p-2 rounded-md hover:bg-slate-100 text-slate-500"
            >
                <ChevronLeft size={20} />
            </button>
            
            {/* Month and Year Selectors */}
            <select
                value={currentDate.getMonth()}
                onChange={(e) => handleMonthSelect(parseInt(e.target.value, 10))}
                className="calendar-nav-select"
            >
                {MONTHS.map((month, index) => (
                    <option key={month} value={index}>{month}</option>
                ))}
            </select>
            <select
                value={currentDate.getFullYear()}
                onChange={(e) => handleYearSelect(parseInt(e.target.value, 10))}
                className="calendar-nav-select"
            >
                {yearRange.map(year => (
                    <option key={year} value={year}>{year}</option>
                ))}
            </select>
            
            {/* Next Month Button */}
            <button
                onClick={() => setCurrentDate(d => new Date(d.setMonth(d.getMonth() + 1)))}
                className="p-2 rounded-md hover:bg-slate-100 text-slate-500"
            >
                <ChevronRight size={20} />
            </button>
        </div>
      </div>

      {/* Calendar */}
      <div className={`calendar-container ${isLoading ? 'opacity-50' : ''}`}>
        <Calendar
          tileClassName={tileClassName}
          tileContent={tileContent}
          onActiveStartDateChange={({ activeStartDate }) => setCurrentDate(activeStartDate || new Date())}
          activeStartDate={currentDate}
          showNavigation={false} // Hide default navigation
          formatShortWeekday={(_, date) => ['S', 'M', 'T', 'W', 'T', 'F', 'S'][date.getDay()]}
        />
      </div>

       {/* Footer: Summary & Legend (no changes here) */}
       <div className="mt-6 flex flex-col md:flex-row items-start justify-between gap-6 border-t border-slate-200 pt-5">
           {/* Summary Stats */}
           <div className="grid grid-cols-3 gap-6 text-center">
               <div className="px-2">
                  <Briefcase className="mx-auto h-6 w-6 text-slate-500 mb-1" />
                  <p className="text-xl font-bold text-slate-800">{summaryStats.totalHours}</p>
                  <p className="text-xs text-slate-500">Total Hours</p>
               </div>
               <div className="px-2">
                  <CalendarCheck className="mx-auto h-6 w-6 text-slate-500 mb-1" />
                  <p className="text-xl font-bold text-slate-800">{summaryStats.totalDays}</p>
                  <p className="text-xs text-slate-500">Days Present</p>
               </div>
               <div className="px-2">
                  <Clock className="mx-auto h-6 w-6 text-slate-500 mb-1" />
                  <p className="text-xl font-bold text-slate-800">{summaryStats.averageHours}</p>
                  <p className="text-xs text-slate-500">Avg. Hours/Day</p>
               </div>
           </div>

           {/* Legend */}
           <div className="flex items-center gap-4">
              <span className="text-xs text-slate-500 font-medium">Less</span>
              <div className="flex gap-1">
                  <div className="h-4 w-4 rounded-sm bg-red-100" title="Low hours"></div>
                  <div className="h-4 w-4 rounded-sm bg-red-300" title="Medium hours"></div>
                  <div className="h-4 w-4 rounded-sm bg-red-500" title="High hours"></div>
              </div>
              <span className="text-xs text-slate-500 font-medium">More</span>
           </div>
       </div>
    </div>
  );
};

export default AttendanceCalendar;