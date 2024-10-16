import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { PageTitle } from "../../utils/PageTitle";
import { formatDateMonthYear } from "../../utils/helperFunction";
import { useEmployeeImageQuery } from "../../redux/features/employee/employeeApi";
import Loader from "../Loader";
import { HiAcademicCap } from "react-icons/hi2";
import CustomModal from "../../utils/CustomModal";
import { useEffect, useState } from "react";
import AddAcademic from "./education/AddAcademic";
import AddProfessional from "./education/AddProfessional";
import { FaMedal, FaTools } from "react-icons/fa";
import AddTrainings from "./education/AddTrainings";
import { GiSkills } from "react-icons/gi";
import AddSkill from "./education/AddSkill";
import Reportees from "./entities/Reportees";
import Staff from "./entities/Staff";
import PersonalDetails from "./PersonalDetails";
import { useAttendanceInfoQuery } from "../../redux/features/employee-portal-api/authApi";
import HighlightedCalendar from "./entities/HighlightedCalendar";
import { useLoadEmployeeQuery } from "../../redux/features/api/employee-portalSlice";

const DashboardEP = () => {
  PageTitle("Employee Portal Dashboard");
  const { employee } = useSelector((state: RootState) => state.employee_auth);
  const [addAcademic, setAddAcademic] = useState(false);
  const [addProfessional, setAddProfessional] = useState(false);
  const [addTraining, setAddTraining] = useState(false);
  const [addSkill, setAddSkill] = useState(false);

  const { refetch } = useLoadEmployeeQuery({});

  useEffect(() => {
    refetch();
  }, []);

  let year = 2024;
  let month = "september";

  const { data: attendanceData } = useAttendanceInfoQuery({ month, year });

  // Map hours to days
  const daysWithHours = attendanceData?.data
    ?.map((hour: any, index: any) =>
      hour > 0 ? { day: index + 1, hours: hour } : null
    )
    ?.filter((entry: any) => entry !== null);

  const passport_image = employee?.passport_image
    ? employee?.passport_image
    : "";

  const { data, isLoading } = useEmployeeImageQuery({
    id: passport_image,
  });

  const imgUrl = data?.data?.img_url;

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      {addAcademic && (
        <CustomModal
          open={addAcademic}
          setOpen={setAddAcademic}
          Component={AddAcademic}
          data={employee?.academic_qualifications}
          // refetch={refetch}
        />
      )}

      {addProfessional && (
        <CustomModal
          open={addAcademic}
          setOpen={setAddProfessional}
          Component={AddProfessional}
          data={employee?.professional_qualifications}
          // refetch={refetch}
        />
      )}

      {addTraining && (
        <CustomModal
          open={addTraining}
          setOpen={setAddTraining}
          Component={AddTrainings}
          data={employee?.trainings}
          // refetch={refetch}
        />
      )}

      {addSkill && (
        <CustomModal
          open={addSkill}
          setOpen={setAddSkill}
          Component={AddSkill}
          data={employee?.special_skills}
          // refetch={refetch}
        />
      )}

      <div className="flex w-full flex-wrap justify-center gap-x-10 gap-y-3 text-[#000000E6]">
        {/* left side of the main */}
        <div className="mx-auto w-full max-w-[576px] md:w-[40%] space-y-5 px-3">
          {/* first section */}
          <section className="w-full p-2 rounded-md">
            <div className="flex gap-y-3 gap-x-6 flex-wrap bg-white p-2">
              <div className="w-[150px] rounded-full border ring-2 ring-gray-300">
                <img
                  src={`${imgUrl ? imgUrl : "/images/user-avatar.png"}`}
                  alt=""
                  className="w-full h-full rounded-full"
                />
              </div>
              <div className="text-[#555] space-y-1.5">
                <p className="font-bold text-xl text-[#000000E6]">
                  {employee
                    ? employee?.firstname +
                      " " +
                      employee?.lastname +
                      " " +
                      employee?.other_names
                    : "-"}
                </p>
                <p className="text-[#000000E6]">{employee?.staff_id}</p>
                <p className="text-[#000000E6]">
                  {employee ? employee?.personal_email : "-"}
                </p>
                <p className="text-[#000000E6]">{employee?.grade}</p>
                {employee?.is_head && employee?.entity?.name ? (
                  <p className="text-[#000000E6]">{`Head of ${employee?.entity?.name}`}</p>
                ) : (
                  <p className="text-[#000000E6]">{`${employee?.entity?.name}`}</p>
                )}
                <p className="text-[#000000E6]">
                  {employee?.ghana_card_number}
                </p>
              </div>
            </div>
          </section>

          <PersonalDetails employee={employee} />

          <HighlightedCalendar />
        </div>

        {/* right side of the main */}
        <div className="mx-auto w-full max-w-[576px] md:w-[40%] space-y-5 py-2 px-3">
          {/* educational qualifications */}
          <section className="w-full p-2 rounded-md">
            <h3 className="font-bold text-xl max-sm:text-lg">
              Educational Qualifications
            </h3>
            <div className="bg-white p-2">
              {/* academic  qualification*/}
              <div className="">
                <div className="flex justify-between mb-3">
                  <p className="font-medium text-xl">Academic</p>
                  <span className="flex gap-4">
                    {/* <MdAdd
                      size={25}
                      className="cursor-pointer"
                      onClick={() => setAddAcademic(true)}
                    /> */}
                    {/* <MdOutlineEdit size={24} className="cursor-pointer" /> */}
                  </span>
                </div>
                {/* map academic array */}
                {employee?.academic_qualifications &&
                  employee?.academic_qualifications?.length > 0 &&
                  employee.academic_qualifications.map((info: any, i: any) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <HiAcademicCap
                        size={25}
                        className="text-[#1E3A8A] mt-1.5"
                      />
                      <div>
                        <p className="font-medium text-[20px] text-[#000000E6]">
                          {info.institution}{" "}
                        </p>
                        <p className="text-[#000000E6]">{info.name}</p>
                        <p className="text-[#000000E6]">
                          {info?.start_date &&
                            formatDateMonthYear(info.start_date)}
                          {info?.end_date &&
                            " - " + formatDateMonthYear(info.end_date)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
              <br />
              <br />
              {/* professional  qualification*/}
              <div className="">
                <div className="flex justify-between mb-3">
                  <p className="font-medium text-xl">Professional</p>
                  {/* <span className="flex gap-4">
                    <MdAdd
                      size={25}
                      className="cursor-pointer"
                      onClick={() => setAddProfessional(true)}
                    />
                    <MdOutlineEdit size={24} className="cursor-pointer" />
                  </span> */}
                </div>
                {/* map  array */}
                {employee?.professional_qualifications &&
                  employee?.professional_qualifications?.length > 0 &&
                  employee.professional_qualifications.map(
                    (info: any, i: any) => (
                      <div key={i} className="flex gap-2 mb-2">
                        <FaMedal size={25} className="text-[#065F46] mt-1.5" />
                        <div>
                          <p className="font-medium text-[20px] text-[#000000E6]">
                            {info.institution}{" "}
                          </p>
                          <p className="text-[#000000E6]">{info.name} </p>
                          <p className="text-[#000000E6]">
                            {info?.start_date &&
                              formatDateMonthYear(info.start_date)}
                            {info?.end_date &&
                              " - " + formatDateMonthYear(info.end_date)}
                          </p>
                        </div>
                      </div>
                    )
                  )}
              </div>
              <br />
              <br />
              {/* Training  qualification*/}
              <div className="">
                <div className="flex justify-between mb-3">
                  <p className="font-medium text-xl">Trainings</p>
                  {/* <span className="flex gap-4">
                    <MdAdd
                      size={25}
                      className="cursor-pointer"
                      onClick={() => setAddTraining(true)}
                    />
                    <MdOutlineEdit size={24} className="cursor-pointer" />
                  </span> */}
                </div>
                {/* map  array */}
                {employee?.trainings &&
                  employee?.trainings?.length > 0 &&
                  employee.trainings?.map((info: any, i: any) => (
                    <div key={i} className="flex gap-2 mb-3">
                      <FaTools size={25} className="text-[#F97316] mt-1.5" />

                      <div>
                        <p className="font-medium text-[20px] text-[#000000E6]">
                          {info.body}
                        </p>
                        <p className="text-[#000000E6]">{info.name}</p>
                        <p className="text-[#000000E6]">
                          {info?.certification}
                        </p>
                        <p className="text-sm text-[#000000E6]">
                          {info?.start_date &&
                            "Issued Date" +
                              " - " +
                              formatDateMonthYear(info.start_date)}
                        </p>
                        <p
                          className={`text-sm ${
                            info?.expires &&
                            info?.end_date &&
                            new Date(info.end_date) <= new Date()
                              ? "text-red-600 font-bold" // Red color for expired dates
                              : "text-[#000000E6]"
                          }`}
                        >
                          {info?.expires && info?.end_date
                            ? new Date(info.end_date) <= new Date()
                              ? "Expiry Date - " +
                                formatDateMonthYear(info.end_date) +
                                " (expired)"
                              : "Expiry Date - " +
                                formatDateMonthYear(info.end_date)
                            : ""}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
              <br />
              <br />
              {/* special skills */}
              <div className="">
                <div className="flex justify-between mb-3">
                  <p className="font-medium text-xl">Special Skills</p>
                  {/* <span className="flex gap-4">
                    <MdAdd
                      size={25}
                      className="cursor-pointer"
                      onClick={() => setAddSkill(true)}
                    />
                    <MdOutlineEdit size={24} className="cursor-pointer" />
                  </span> */}
                </div>
                {/* map  array */}
                {employee?.special_skills &&
                  employee?.special_skills?.length > 0 &&
                  employee.special_skills.map((info: any, i: any) => (
                    <div key={i} className="flex gap-2 mb-3">
                      <GiSkills size={25} className="text-[#7C3AED] mt-1.5" />
                      <div>
                        <p className="font-medium text-[20px] text-[#000000E6]">
                          {info.name}
                        </p>
                        <p className="text-[#000000E6]">
                          {info.proficiency_level}{" "}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </section>
          <br />
          <Staff entity_id={employee?.entity?._id} />
          <br />
          {employee?.is_head && <Reportees entity_id={employee?.entity?._id} />}
        </div>
      </div>
    </>
  );
};

export default DashboardEP;
