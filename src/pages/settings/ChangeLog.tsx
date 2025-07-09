import { PageTitle } from "../../utils/PageTitle";

const ChangeLog = () => {
  PageTitle("User Manual | Payroll");

  return (
    <>
      <div className="pt-4 px-2 w-full  flex flex-wrap">
        <div className="w-[80%] max-md:w-full mx-8">
          <h1 className="underline text-xl mb-3 mt-6 font-medium mr-4">
            User Manual
          </h1>
          <div className=" bg-gray-100 p-4 overflow-y-auto">
            <div className="mb-8">
              <div>
                <span className="text-sm text-green-600">Version 1.0.0</span>{" "}
                {/* <span>- 27th March 2024</span> */}
                <a
                  href="/ERP_DOCUMENTATION.pdf"
                  download
                  className="bg-green-600 hover:bg-green-500 text-white text-sm px-4 py-1 rounded inline-flex items-center gap-2"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4"
                    />
                  </svg>
                  Download PDF
                </a>
                <div className="text-sm mt-2 hidden">
                  <ul className="list-disc ml-6">
                    <li>
                      <strong>Initial Release:</strong> Introduced core
                      functionalities, including:
                      <ul className="list-disc ml-6 space-y-1.5">
                        <li>
                          HR Model: Manage employee records and track HR
                          metrics.
                          <ul className="list-disc ml-6 space-y-1.5">
                            <li>Leave application management</li>
                            <li>Employee Portal</li>
                          </ul>
                        </li>
                        <li>
                          Payroll Model:
                          <ul className="list-disc ml-6 space-y-1.5">
                            <li>
                              Hourly rate calculations for accurate payroll
                              runs.
                            </li>
                            <li>
                              Upload attendance Excel files to calculate working
                              hours automatically.
                            </li>
                            <li>Overtime application management</li>
                            <li>
                              Generate payroll reports for analysis and
                              compliance.
                            </li>
                          </ul>
                        </li>
                        <li>
                          User Management: Control access and manage user roles
                          effectively.
                        </li>
                      </ul>
                      <ul className="list-disc ml-6">
                        <li>
                          Added backup and restore functionality:
                          <ul className="list-disc ml-6 space-y-1.5">
                            <li>Backup database to ensure data integrity.</li>
                            <li>
                              Download backup files in .gz format for secure
                              storage.
                            </li>
                            <li>
                              Restore system state from previous backups for
                              business continuity.
                            </li>
                          </ul>
                        </li>
                      </ul>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-center items-center">
          <img src="/images/jodi-logo.png" alt="LOGO" />
        </div>
      </div>
    </>
  );
};

export default ChangeLog;
