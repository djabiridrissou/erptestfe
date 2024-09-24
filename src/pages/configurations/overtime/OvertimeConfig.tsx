import React, { useEffect, useState } from "react";
import {
  useOvertimeConfigListQuery,
  useOvertimeConfigUpdateMutation,
} from "../../../redux/features/configurations/overtimeApi";

import { toast } from "react-hot-toast";
import Loader from "../../../components/Loader";

interface OvertimeData {
  name: string;
  hourly_rate_multiplier: number;
  num_of_hours: number;
  needs_approval: boolean;
  _id?: string;
}

const OvertimeConfig: React.FC = () => {
  const [tableDataOvertime, setTableDataOvertime] = useState<OvertimeData[]>([
    {
      name: "",
      hourly_rate_multiplier: 0,
      num_of_hours: 0,
      needs_approval: false,
    },
  ]);

  const { data: overtimeData, isLoading: isOvertimeDataLoading } =
    useOvertimeConfigListQuery({});
  const [updateOvertime] = useOvertimeConfigUpdateMutation();

  useEffect(() => {
    if (overtimeData?.data) {
      setTableDataOvertime([...overtimeData.data]);
    }
  }, [overtimeData]);

  const handleAddRowOvertime = () => {
    setTableDataOvertime((prevData) => [
      ...prevData,
      {
        name: "",
        hourly_rate_multiplier: 0,
        num_of_hours: 0,
        needs_approval: false,
      },
    ]);
  };

  const handleRemoveRowOvertime = (index: number) => {
    setTableDataOvertime((prevData) => {
      const updatedData = [...prevData];
      updatedData.splice(index, 1);
      return updatedData;
    });
  };

  const handleChangeOvertime = (
    index: number,
    key: keyof OvertimeData,
    value: string | number | boolean
  ) => {
    setTableDataOvertime((prevData) => {
      const updatedData = [...prevData];
      updatedData[index] = { ...updatedData[index], [key]: value };
      return updatedData;
    });
  };

  const handleSubmitOvertime = async () => {
    try {
      await updateOvertime({ data: tableDataOvertime })
        .unwrap()
        .then((res) => {
          toast.success(res?.message);
        });
    } catch (error) {
      toast.error("Make sure you fill all the available fields");
    }
  };

  if (isOvertimeDataLoading) {
    return <Loader />;
  }

  return (
    <div className="pt-4 px-2">
      <h1 className="text-[18px] mb-3 font-bold">Overtime Config</h1>
      <div>
        <div className="max-h-[60vh] mx-8 overflow-y-auto bg-white rounded-sm shadow-sm mt-10">
          <table className="table-auto w-full bg-white">
            <thead className="sticky -top-1 text-[14.4px] z-[9] bg-slate-100">
              <tr>
                <th>No</th>
                <th>Name</th>
                <th>Hourly Rate Multiplier</th>
                <th>Number of Hours</th>
                <th>Needs Approval</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tableDataOvertime.map((row: OvertimeData, index: number) => (
                <tr key={index}>
                  <td className="text-center p-3">{index + 1}</td>
                  <td className="text-center p-3">
                    <input
                      type="text"
                      value={row.name}
                      placeholder="Enter overtime name"
                      onChange={(e) =>
                        handleChangeOvertime(index, "name", e.target.value)
                      }
                      className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                    />
                  </td>
                  <td className="text-center p-3">
                    <input
                      type="number"
                      value={row.hourly_rate_multiplier}
                      placeholder="Enter rate multiplier"
                      onChange={(e) =>
                        handleChangeOvertime(
                          index,
                          "hourly_rate_multiplier",
                          parseFloat(e.target.value)
                        )
                      }
                      className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                    />
                  </td>
                  <td className="text-center p-3">
                    <input
                      type="number"
                      value={row.num_of_hours}
                      placeholder="Enter number of hours"
                      onChange={(e) =>
                        handleChangeOvertime(
                          index,
                          "num_of_hours",
                          parseInt(e.target.value, 10)
                        )
                      }
                      className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                    />
                  </td>
                  <td className="text-center p-3">
                    <input
                      type="checkbox"
                      checked={row.needs_approval}
                      onChange={(e) =>
                        handleChangeOvertime(
                          index,
                          "needs_approval",
                          e.target.checked
                        )
                      }
                      className="focus:ring-[#39afd1] checked:ring-2 h-5 w-5"
                    />
                  </td>
                  <td className="p-3 flex gap-x-2 justify-center mt-1">
                    {index === tableDataOvertime.length - 1 ? (
                      <>
                        {index !== 0 && (
                          <button
                            className="bg-red-500 text-white px-3 py-[4px]  rounded-sm"
                            onClick={() => handleRemoveRowOvertime(index)}
                          >
                            -
                          </button>
                        )}
                        <button
                          className="bg-[#39afd1] text-white px-3 py-[4px] rounded-sm"
                          onClick={handleAddRowOvertime}
                        >
                          +
                        </button>
                      </>
                    ) : (
                      <button
                        className="bg-red-500 text-white px-3 py-[4px] rounded-sm"
                        onClick={() => handleRemoveRowOvertime(index)}
                      >
                        -
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="w-full flex justify-center mt-4">
          <button
            className="bg-[#39afd1] text-white px-3 py-2 rounded-sm shadow-md"
            onClick={handleSubmitOvertime}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default OvertimeConfig;
