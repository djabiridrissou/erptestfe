import { useEffect, useState } from "react";
import CustomModal from "../../utils/CustomModal";
import { PageTitle } from "../../utils/PageTitle";
import { BiSortAlt2 } from "react-icons/bi";
import { FaFile, FaTrash } from "react-icons/fa";
import { Modal, Pagination } from "antd";
import { styles } from "../../styles";
import UploadAttendants from "./UploadAttendants";
import {
  useEmployeesWorkedHoursListQuery,
  useDeleteAttendanceEntryMutation,
} from "../../redux/features/reports/payrollRun";
// import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { BsFillCalendar3WeekFill } from "react-icons/bs";

const getCurrentMonth = () => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
  return `${year}-${month}`;
};

const Attendants = () => {
  PageTitle("Attendance | Payroll");
  const [add, setAdd] = useState(false);
  const [remove, setRemove] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  let monthYear = selectedMonth.split("-");
  let year = monthYear[0];
  let monthNo = monthYear[1];
  let month = "March";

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

  const {
    data: employeeWorkedHoursListData,
    isLoading: isEmployeeWorkedHoursListLoading,
    refetch,
  } = useEmployeesWorkedHoursListQuery({
    month,
    year,
    page,
    limit,
    searchTerm,
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleSort = (field: any) => {
    if (field === sortField) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [calendarData, setCalendarData] = useState<any>([]);

  //view qualifications
  const handlePreviewDays = (data: any) => {
    setCalendarData(data);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCalendarData([]);
  };

  // Map hours to days
  const daysWithHours = calendarData?.days
    ?.map((hour: any, index: any) =>
      hour > 0 ? { day: index + 1, hours: hour } : null
    )
    ?.filter((entry: any) => entry !== null);

  const countDays = (days: any) => {
    const daysWithHours = days
      ?.map((hour: any, index: any) =>
        hour > 0 ? { day: index + 1, hours: hour } : null
      )
      ?.filter((entry) => entry !== null);

    return daysWithHours?.length || 0;
  };

  // if (isEmployeeWorkedHoursListLoading) {
  //   return <Loader />;
  // }

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={UploadAttendants}
          refetch={refetch}
        />
      )}

      {remove && (
        <CustomModal
          open={remove}
          setOpen={setRemove}
          Component={DeleteAttendanceEntry}
          refetch={refetch}
        />
      )}

      <Modal open={isModalOpen} onCancel={handleCloseModal} footer={null}>
        <div className="mt-6">
          <HighlightedCalendar
            daysWithHours={daysWithHours as any}
            month={monthNo}
            year={parseInt(year)}
          />
        </div>
      </Modal>

      <div className="pt-4 px-2">
        <h1 className="text-[18px] mb-3 font-bold">Employee's working hours</h1>

        <div className="bg-white p-4">
          <div className="flex justify-between items-center mb-2 max-sm:flex-wrap gap-2">
            <div className="flex items-center gap-1">
              <span className="max-md:hidden block">Period: </span>
              <input
                type="month"
                id="month"
                className={`${styles.input} text-[#6c757d] border-black border-[1px] !text-sm`}
                value={selectedMonth}
                onChange={handleDateChange}
              />
            </div>
            <div className="w-[25%] max-md:w-[55%] ">
              <input
                type="text"
                name="search"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
                placeholder="Search..."
                className={`w-full text-[14px] px-[0.75rem] py-1.5 border border-gray-400 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.2px] focus:ring-gray-300 focus:border-gray-400`}
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                className="flex items-center justify-center gap-1 bg-[#39afd1] text-white py-[7.2px] px-[14.4px] max-md:px-[10px] shadow-md rounded-sm focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] transition-all duration-300"
                onClick={() => setAdd(true)}
              >
                <FaFile size={15} />
                <span className="max-md:hidden">Load</span>
              </button>

              <button
                className={`${styles.primary_button} gap-1 bg-red-500 focus:ring-red-800 hover:bg-red-800`}
                onClick={() => setRemove(true)}
                title="Delete Attendance Entry"
              >
                <FaTrash size={14} />
                <span className="max-md:hidden">Delete Attendance Entry</span>
              </button>
            </div>
          </div>
          <div className="table-wrapper max-h-[65vh] overflow-auto bg-white rounded-sm shadow-sm">
            <div className="overflow-auto">
              <table className={`${styles.table}`}>
                <thead className={`${styles.thead}`}>
                  <tr className="">
                    <th className={`${styles.th}`}>No</th>
                    <th className={`${styles.th}`}>
                      <span
                        className={`${styles.sort_span}`}
                        onClick={() => handleSort("staff_id")}
                      >
                        Staff ID
                        <BiSortAlt2 className="text-[18px]" />
                      </span>
                    </th>

                    <th className={`${styles.th}`}>
                      <span>Days Count</span>
                    </th>

                    <th className={`${styles.th}`}>
                      <span>Days Preview</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {employeeWorkedHoursListData?.data &&
                  employeeWorkedHoursListData?.data?.hours?.length > 0 ? (
                    employeeWorkedHoursListData?.data?.hours?.map(
                      (employee: any, index: any) => (
                        <tr
                          key={index}
                          className={
                            index % 2 === 0 ? "bg-white" : "bg-slate-50"
                          }
                        >
                          <td className={`${styles.td}`}>
                            {(page - 1) * limit + index + 1}
                          </td>
                          <td className={`${styles.td}`}>
                            {employee.staff_id}
                          </td>
                          <td className={`${styles.td}`}>
                            {employee?.days && countDays(employee?.days)}
                          </td>
                          <td className={`${styles.td}`}>
                            <span
                              className="flex items-center text-gray-700 gap-4 cursor-pointer"
                              onClick={() => handlePreviewDays(employee)}
                            >
                              <BsFillCalendar3WeekFill
                                size={22}
                                title="Days Preview"
                              />
                            </span>
                          </td>
                        </tr>
                      )
                    )
                  ) : (
                    <tr>
                      <td
                        className="text-center py-4 text-red-500 font-bold"
                        colSpan={9}
                      >
                        No data
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex  mt-4 justify-between">
            <div className="flex gap-1 items-center">
              <span className="max-md:hidden">Show</span>
              <select
                name="limit"
                id="limit"
                value={limit}
                onChange={(e) => setLimit(parseInt(e.target.value))}
                className={`text-[14px] px-[1rem] py-[0.2rem] border border-gray-400 rounded-[0.25rem] shadow-md placeholder-[#8391a2] focus:ring-[0.3px] focus:ring-gray-300 focus:border-gray-500`}
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="max-md:hidden">entries</span>
            </div>
            <Pagination
              current={page}
              pageSize={limit}
              total={
                employeeWorkedHoursListData?.data &&
                employeeWorkedHoursListData?.data?.totalCount
              }
              onChange={handleChangePage}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </>
  );
};

import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { useFormik } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { formatDate2 } from "../../utils/helperFunction";

interface HighlightedCalendarProps {
  daysWithHours: { day: number; hours: number }[];
  month: string;
  year: number;
}

const HighlightedCalendar: React.FC<HighlightedCalendarProps> = ({
  daysWithHours,
  month,
  year,
}) => {
  const [selectedDate, setSelectedDate] = useState<Date | any>(null);

  const numericMonth = parseInt(month, 10);

  const tileClassName = ({ date, view }: any) => {
    if (view === "month" && date.getMonth() === numericMonth - 1) {
      const day = date.getDate();
      const dayEntry = daysWithHours?.find((entry) => entry.day === day);
      if (dayEntry) {
        return "highlight"; // Apply the highlight class
      }
    }
    return null;
  };

  const getTileContent = ({ date }: { date: Date }) => {
    const day = date.getDate();
    const monthValue = date.getMonth() + 1;
    const yearValue = date.getFullYear();

    if (monthValue === numericMonth && yearValue === year) {
      const dayEntry = daysWithHours?.find((entry) => entry.day === day);
      if (dayEntry) {
        return <div className="tile-content">{dayEntry.hours} hrs</div>;
      }
    }
    return null;
  };

  return (
    <div>
      <Calendar
        value={selectedDate}
        onChange={setSelectedDate}
        tileClassName={tileClassName}
        tileContent={getTileContent}
        activeStartDate={new Date(year, numericMonth - 1)}
      />
      <style>
        {`
          .highlight {
            background-color: #28a745 !important;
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

const schema = Yup.object().shape({
  date: Yup.string().required("Date is required"),
});

const DeleteAttendanceEntry = ({ setOpen, refetch }) => {
  const [removeAttendance, { data, isSuccess, isLoading, error }] =
    useDeleteAttendanceEntryMutation();

  const formik = useFormik({
    initialValues: {
      date: "",
    },
    validationSchema: schema,
    onSubmit: async ({ date }) => {
      await removeAttendance({
        date,
      });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${
        data?.message
          ? data?.message
          : `${formatDate2(values.date)} Attendance Removed Successfully`
      }`;

      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
          setOpen(false);
        }
      });
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  return (
    <div>
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <br />
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label
            htmlFor="date"
            className={`${styles.label} text-red-500 font-bold`}
          >
            Select Attendance Date to Delete
          </label>
          <input
            type="date"
            id="date"
            value={values.date}
            onChange={handleChange}
            className={`${styles.input}`}
          />
          {errors.date && touched.date && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.date}
            </span>
          )}
        </div>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button type="submit" className={`${styles.small_btn} `}>
            {isLoading ? "Please wait" : "Remove"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Attendants;
