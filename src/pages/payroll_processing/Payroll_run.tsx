import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { PageTitle } from "../../utils/PageTitle";
import { usePayrollRunMutation } from "../../redux/features/reports/payrollRun";
import Loader from "../../components/Loader";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const schema = Yup.object().shape({
  monthYear: Yup.string().required("Please select month"),
});

const getCurrentMonth = () => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
  return `${year}-${month}`;
};

const Payroll_run = () => {
  PageTitle("Payroll Run | Payroll");
  const navigate = useNavigate();
  const [isAttendanceOn, setIsAttendanceOn] = useState(true);

  const toggleAttendance = () => {
    setIsAttendanceOn((prevState) => !prevState);
  };

  let use_hourly: number;
  isAttendanceOn ? (use_hourly = 1) : (use_hourly = 0);

  const [payrollRun, { data, isLoading, isSuccess, error }] =
    usePayrollRunMutation();

  const formik = useFormik({
    initialValues: {
      monthYear: getCurrentMonth(),
    },
    validationSchema: schema,

    onSubmit: async () => {
      await payrollRun({ year, pay_month, use_hourly });
    },
  });

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  let monthYear = values.monthYear.split("-");
  let year = monthYear[0];
  let monthNo = monthYear[1];
  let pay_month: string;

  if (monthNo == "01") {
    pay_month = "January";
  }
  if (monthNo == "02") {
    pay_month = "February";
  }
  if (monthNo == "03") {
    pay_month = "March";
  }
  if (monthNo == "04") {
    pay_month = "April";
  }
  if (monthNo == "05") {
    pay_month = "May";
  }
  if (monthNo == "06") {
    pay_month = "June";
  }
  if (monthNo == "07") {
    pay_month = "July";
  }
  if (monthNo == "08") {
    pay_month = "August";
  }
  if (monthNo == "09") {
    pay_month = "September";
  }
  if (monthNo == "10") {
    pay_month = "October";
  }
  if (monthNo == "11") {
    pay_month = "November";
  }
  if (monthNo == "12") {
    pay_month = "December";
  }

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Successful!";
      Swal.fire({
        title: message,
        icon: "success",
        // timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          navigate("/payroll-test-run");
          window.location.reload();
        }
      });
      localStorage.setItem("year", year);
      localStorage.setItem("pay_month", pay_month);
      localStorage.setItem("forecast", "1");
      localStorage.setItem("dash_forecast", "1");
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

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="pt-4 px-2">
        <h1 className="text-[18px] mb-3 font-medium">Payroll Run</h1>

        <div className="p-4">
          <div className="flex flex-col gap-2 mb-2 max-w-[490px] mx-auto bg-white rounded-sm">
            <h1 className="py-[12px] px-[14px] border-b w-full">
              Run Payroll for
            </h1>
            <form
              className="py-[12px] px-[14px] flex flex-col"
              onSubmit={handleSubmit}
            >
              <label htmlFor="monthYear" className={styles.label}>
                Chose Month
              </label>
              <input
                type="month"
                id="monthYear"
                className={`${styles.input} text-[#6c757d]`}
                value={values.monthYear}
                onChange={handleChange}
              />
              {errors.monthYear && touched.monthYear && (
                <span className="text-red-500 pt-2 block fade-in">
                  {errors.monthYear}
                </span>
              )}
              <br />
              <div className="">
                <label className={`${styles.label} `}>
                  Use Employee Attendance:
                </label>
                <div className="toggle-switch-container">
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={isAttendanceOn}
                      onChange={toggleAttendance}
                      className=""
                      disabled
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
              <br />
              <br />
              <div className="flex justify-center">
                <button className="bg-[#39afd1] text-[white] text-sm px-[14.4px] py-[7.2px] shadow-md rounded-sm focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] transition-all duration-300">
                  Submit
                </button>
              </div>
            </form>
            <br />
          </div>
        </div>
      </div>
    </>
  );
};

export default Payroll_run;
