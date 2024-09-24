
import { PageTitle } from "../../utils/PageTitle";
import { MdDownload } from "react-icons/md";
import { IoCloudUploadOutline } from "react-icons/io5";

const BackupAndRestore = () => {
    PageTitle("Backup & Restore | Payroll");

    return (
        <>
            <div className="pt-4 px-2">
                <h1 className="text-[18px] mb-3 font-medium">Backup & Restore</h1>
                <div className="flex justify-end w-full p-4 border-b-2">
                    <div>
                        <button className="flex items-center justify-center bg-[#39afd1] text-white py-[7.2px] px-[14.4px] max-md:px-[10px] shadow-md rounded-sm focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] transition-all duration-300">
                            <MdDownload size={18} />
                            <span className="max-md:hidden flex">Export Backup</span>
                        </button>
                    </div>
                </div>
                <div className="flex justify-center w-full">
                    <div className="flex-col justify-center py-[100px]">
                        <div className="mb-4 flex justify-center">
                            <h1 className="text-[18px] font-semibold">Preview</h1>
                        </div>

                        <div className="w-[1200px] ] sm:w-[1000px] h-[200px] gap-y-3 flex flex-col items-center border-dashed border border-separate  border-green-700 py-[65px]">
                            <IoCloudUploadOutline size={18} color="#39afd1" className="animate-bounce" />
                            <p className="text-green-700">Click to choose a backup file or drag it here</p>
                        </div>
                        <div className="flex justify-center mt-4 gap-x-8">
                            <button className="flex items-center justify-center bg-[#39afd1] text-white py-[7.2px] px-[14.4px] max-md:px-[10px] shadow-md rounded-sm focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] transition-all duration-300">
                              
                                <span className="max-md:hidden flex">Restore Backup</span>
                            </button>
                            <button className="flex items-center justify-center bg-[#39afd1] text-white py-[7.2px] px-[14.4px] max-md:px-[10px] shadow-md rounded-sm focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] transition-all duration-300">
                              
                                <span className="max-md:hidden flex">Reset the Form</span>
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </>
    )
};

export default BackupAndRestore;