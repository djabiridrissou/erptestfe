
import { FaUser, FaClock } from "react-icons/fa";
import { PageTitle } from "../../utils/PageTitle";

const ChangeLog = () => {
    PageTitle("Change Log | Payroll");

    return (
        <>
            <div className="pt-4 px-2 w-full  flex">

                <div className="w-1/2 mx-8">
                    <h1 className="underline text-xl mb-3 mt-6 font-medium">CHANGES LOG</h1>
                    <div className=" bg-gray-100 p-4 overflow-y-auto">
                        <div className="mb-8">
                            <div>
                                <span className="text-sm text-green-600">Version 1.0.0</span> <span>- 13th March 2024</span>
                                <p className="text-sm mt-2">
                                    <ul className="list-disc">
                                        <li>Initial Release</li>
                                        <li>User Interface</li>
                                    </ul>
                                </p>
                            </div>
                            <div className=" flex items-center mt-2">
                                <FaUser size={8} className=" text-gray-500 mr-2" />
                                <span className="text-[10px] text-gray-500">John Doe</span>
                                <FaClock size={8} className=" text-gray-500 ml-4 mr-2" />
                                <span className="text-[10px] text-gray-500">13th March 2024</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="w-1/2 flex h-[800px] lg:h-[700px] overflow-hidden justify-center items-center">
                    <img src="/images/jodi-logo.png" alt="LOGO" />
                </div>
            </div>
        </>
    )
};

export default ChangeLog;