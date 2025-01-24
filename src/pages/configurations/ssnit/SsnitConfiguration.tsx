import React, { useEffect, useState } from "react";
import Loader from "../../../components/Loader";
import { toast } from "react-hot-toast";
import {
  useSsnitEmployerListQuery,
  useSsnitEmployeeListQuery,
  useSsnitEmployeeUpdateMutation,
  useSsnitEmployerUpdateMutation,

  //tier 1 and tier 2
  useSsnitTier1ListQuery,
  useSsnitTier2ListQuery,
  useSsnitTier1UpdateMutation,
  useSsnitTier2UpdateMutation,
} from "../../../redux/features/configurations/ssnitApi";
import { styles } from "../../../styles";
import { PageTitle } from "../../../utils/PageTitle";
import ContributionCeiling from "./ContributionCeiling";

interface TableData {
  contribution_name: string;
  rate: number;
  effective_date: string;
}

const SsnitConfiguration: React.FC = () => {
  PageTitle("SSNIT config | Payroll");

  const [tableDataEmployer, setTableDataEmployer] = useState<TableData[]>([
    { contribution_name: "", rate: 0, effective_date: "" },
  ]);
  const [tableDataEmployee, setTableDataEmployee] = useState<TableData[]>([
    { contribution_name: "", rate: 0, effective_date: "" },
  ]);
  const [tableDataTier1, setTableDataTier1] = useState<TableData[]>([
    { contribution_name: "", rate: 0, effective_date: "" },
  ]);
  const [tableDataTier2, setTableDataTier2] = useState<TableData[]>([
    { contribution_name: "", rate: 0, effective_date: "" },
  ]);
  const { data: employerData, isLoading: isEmployerDataLoading } =
    useSsnitEmployerListQuery({});
  const { data: employeeData, isLoading: isEmployeeDataLoading } =
    useSsnitEmployeeListQuery({});

  const { data: tier1Data, isLoading: isTier1DataLoading } =
    useSsnitTier1ListQuery({});
  const { data: tier2Data, isLoading: isTier2DataLoading } =
    useSsnitTier2ListQuery({});

  const [updateEmployer] = useSsnitEmployerUpdateMutation();
  const [updateEmployee] = useSsnitEmployeeUpdateMutation();

  const [updateTier1] = useSsnitTier1UpdateMutation();
  const [updateTier2] = useSsnitTier2UpdateMutation();

  useEffect(() => {
    if (employerData?.data) {
      setTableDataEmployer([...employerData?.data]);
    }
    if (employeeData?.data) {
      setTableDataEmployee([...employeeData?.data]);
    }
    if (tier1Data?.data) {
      setTableDataTier1([...tier1Data?.data]);
    }
    if (tier2Data?.data) {
      setTableDataTier2([...tier2Data?.data]);
    }
  }, [employerData, employeeData, tier1Data, tier2Data]);

  const handleAddRowEmployer = () => {
    setTableDataEmployer((prevData) => [
      ...prevData,
      { contribution_name: "", rate: 0, effective_date: "" },
    ]);
  };
  const handleAddRowEmployee = () => {
    setTableDataEmployee((prevData) => [
      ...prevData,
      { contribution_name: "", rate: 0, effective_date: "" },
    ]);
  };

  const handleRemoveRowEmployer = (index: number) => {
    setTableDataEmployer((prevData) => {
      const updatedData = [...prevData];
      updatedData.splice(index, 1);
      return updatedData;
    });
  };
  const handleRemoveRowEmployee = (index: number) => {
    setTableDataEmployee((prevData) => {
      const updatedData = [...prevData];
      updatedData.splice(index, 1);
      return updatedData;
    });
  };

  const handleAddRowTier1 = () => {
    setTableDataTier1((prevData) => [
      ...prevData,
      { contribution_name: "", rate: 0, effective_date: "" },
    ]);
  };
  const handleAddRowTier2 = () => {
    setTableDataTier2((prevData) => [
      ...prevData,
      { contribution_name: "", rate: 0, effective_date: "" },
    ]);
  };

  const handleRemoveRowTier1 = (index: number) => {
    setTableDataTier1((prevData) => {
      const updatedData = [...prevData];
      updatedData.splice(index, 1);
      return updatedData;
    });
  };
  const handleRemoveRowTier2 = (index: number) => {
    setTableDataTier2((prevData) => {
      const updatedData = [...prevData];
      updatedData.splice(index, 1);
      return updatedData;
    });
  };

  const handleChangeEmployer = (
    index: number,
    key: keyof TableData,
    value: string | number
  ) => {
    setTableDataEmployer((prevData) => {
      const updatedData = [...prevData];
      updatedData[index] = { ...updatedData[index], [key]: value };
      return updatedData;
    });
  };
  const handleChangeEmployee = (
    index: number,
    key: keyof TableData,
    value: string | number
  ) => {
    setTableDataEmployee((prevData) => {
      const updatedData = [...prevData];
      updatedData[index] = { ...updatedData[index], [key]: value };
      return updatedData;
    });
  };

  const handleChangeTier1 = (
    index: number,
    key: keyof TableData,
    value: string | number
  ) => {
    setTableDataTier1((prevData) => {
      const updatedData = [...prevData];
      updatedData[index] = { ...updatedData[index], [key]: value };
      return updatedData;
    });
  };
  const handleChangeTier2 = (
    index: number,
    key: keyof TableData,
    value: string | number
  ) => {
    setTableDataTier2((prevData) => {
      const updatedData = [...prevData];
      updatedData[index] = { ...updatedData[index], [key]: value };
      return updatedData;
    });
  };

  const handleSubmitEmployer = async () => {
    try {
      await updateEmployer({ data: tableDataEmployer })
        .unwrap()
        .then((res) => {
          toast.success(res?.message);
        });
    } catch (error) {
      toast.error("Make sure you fill all the available fields");
    }
  };
  const handleSubmitEmployee = async () => {
    try {
      await updateEmployee({ data: tableDataEmployee })
        .unwrap()
        .then((res) => {
          toast.success(res?.message);
        });
    } catch (error) {
      toast.error("Make sure you fill all the available fields");
    }
  };

  const handleSubmitTier1 = async () => {
    try {
      await updateTier1({ data: tableDataTier1 })
        .unwrap()
        .then((res) => {
          toast.success(res?.message);
        });
    } catch (error) {
      toast.error("Make sure you fill all the available fields");
    }
  };
  const handleSubmitTier2 = async () => {
    try {
      await updateTier2({ data: tableDataTier2 })
        .unwrap()
        .then((res) => {
          toast.success(res?.message);
        });
    } catch (error) {
      toast.error("Make sure you fill all the available fields");
    }
  };

  if (
    isEmployerDataLoading ||
    isEmployeeDataLoading ||
    isTier1DataLoading ||
    isTier2DataLoading
  ) {
    return <Loader />;
  }

  return (
    <div className="text-black">
      <h1 className="text-[18px] mb-3 font-bold p-2">
        SSNIT / Other Contributions
      </h1>

      <div className="flex gap-4 items-center">
        <div className="w-1/2">
          <div className="max-h-[30vh] p-3 overflow-y-auto bg-white rounded-sm shadow-sm">
            <h1 className="text-[18px] font-bold">
              Employer SSF Contributions
            </h1>
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr>
                  <th className={`${styles.th}`}>No</th>
                  <th className={`${styles.th}`}>Contribution Type</th>
                  <th className={`${styles.th}`}>Contribution Rate</th>
                  <th className={`${styles.th} hidden`}>Effective Date</th>
                  <th className={`${styles.th} text-center hidden`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {tableDataEmployer &&
                  tableDataEmployer?.length > 0 &&
                  tableDataEmployer?.map((row: any, index: any) => (
                    <tr key={index}>
                      <td className={`${styles.td}`}>{index + 1}</td>
                      <td className={`${styles.td}`}>
                        <input
                          type="text"
                          value={row.contribution_name}
                          placeholder="Enter the contribution type"
                          onChange={(e) =>
                            handleChangeEmployer(
                              index,
                              "contribution_name",
                              e.target.value
                            )
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className={`${styles.td}`}>
                        <input
                          type="number"
                          value={row.rate === 0 ? "" : row.rate}
                          placeholder="Enter the rate"
                          onChange={(e) =>
                            handleChangeEmployer(index, "rate", e.target.value)
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className={`${styles.td} hidden`}>
                        <input
                          type="date"
                          value={row.effective_date}
                          onChange={(e) =>
                            handleChangeEmployer(
                              index,
                              "effective_date",
                              e.target.value
                            )
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className=" p-3 flex gap-x-2 justify-center mt-1 hidden">
                        {index === tableDataEmployer.length - 1 ? (
                          <>
                            {index !== 0 && (
                              <button
                                className="bg-red-500 text-white px-3 py-[4px]  rounded-sm"
                                onClick={() => handleRemoveRowEmployer(index)}
                              >
                                -
                              </button>
                            )}
                            <button
                              className="bg-[#39afd1] text-white px-3 py-[4px] rounded-sm"
                              onClick={handleAddRowEmployer}
                            >
                              +
                            </button>
                          </>
                        ) : (
                          <button
                            className="bg-red-500 text-white px-3 py-[4px]   rounded-sm"
                            onClick={() => handleRemoveRowEmployer(index)}
                          >
                            -
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <div className="w-full flex justify-center mt-4">
              <button
                className="bg-[#39afd1] text-white px-3 py-2 rounded-sm shadow-md"
                onClick={handleSubmitEmployer}
              >
                Save
              </button>
            </div>
          </div>
        </div>

        <div className="w-1/2">
          <div className="max-h-[30vh] p-3 overflow-y-auto bg-white rounded-sm shadow-sm">
            <h1 className="text-[18px] font-bold">
              Employee SSF Contributions
            </h1>
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr>
                  <th className={`${styles.th}`}>No</th>
                  <th className={`${styles.th}`}>Contribution Type</th>
                  <th className={`${styles.th}`}>Contribution Rate</th>
                  <th className={`${styles.th} hidden`}>Effective Date</th>
                  <th className={`${styles.th} text-center hidden`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {tableDataEmployee &&
                  tableDataEmployee?.length > 0 &&
                  tableDataEmployee?.map((row: any, index: any) => (
                    <tr key={index}>
                      <td className={`${styles.td}`}>{index + 1}</td>
                      <td className={`${styles.td}`}>
                        <input
                          type="text"
                          value={row.contribution_name}
                          placeholder="Enter the contribution type"
                          onChange={(e) =>
                            handleChangeEmployee(
                              index,
                              "contribution_name",
                              e.target.value
                            )
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className={`${styles.td}`}>
                        <input
                          type="number"
                          value={row.rate === 0 ? "" : row.rate}
                          placeholder="Enter the rate"
                          onChange={(e) =>
                            handleChangeEmployee(index, "rate", e.target.value)
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className={`${styles.td} hidden`}>
                        <input
                          type="date"
                          value={row.effective_date}
                          onChange={(e) =>
                            handleChangeEmployee(
                              index,
                              "effective_date",
                              e.target.value
                            )
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className=" p-3 flex gap-x-2 justify-center mt-1 hidden">
                        {index === tableDataEmployee.length - 1 ? (
                          <>
                            {index !== 0 && (
                              <button
                                className="bg-red-500 text-white px-3 py-[4px]  rounded-sm"
                                onClick={() => handleRemoveRowEmployee(index)}
                              >
                                -
                              </button>
                            )}
                            <button
                              className="bg-[#39afd1] text-white px-3 py-[4px] rounded-sm"
                              onClick={handleAddRowEmployee}
                            >
                              +
                            </button>
                          </>
                        ) : (
                          <button
                            className="bg-red-500 text-white px-3 py-[4px]   rounded-sm"
                            onClick={() => handleRemoveRowEmployee(index)}
                          >
                            -
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <div className="w-full flex justify-center mt-4">
              <button
                className="bg-[#39afd1] text-white px-3 py-2 rounded-sm shadow-md"
                onClick={handleSubmitEmployee}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* ======================================================== */}
      <br />
      <br />
      <div className="flex gap-4 items-center">
        <div className="w-1/2">
          <div className="max-h-[30vh] p-3 overflow-y-auto bg-white rounded-sm shadow-sm">
            <h1 className="text-[18px] font-bold">Tier 1</h1>
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr>
                  <th className={`${styles.th}`}>No</th>
                  <th className={`${styles.th}`}>Contribution Type</th>
                  <th className={`${styles.th}`}>Contribution Rate</th>
                  <th className={`${styles.th} hidden`}>Effective Date</th>
                  <th className={`${styles.th} text-center hidden`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {tableDataTier1 &&
                  tableDataTier1?.length > 0 &&
                  tableDataTier1?.map((row: any, index: any) => (
                    <tr key={index}>
                      <td className={`${styles.td}`}>{index + 1}</td>
                      <td className={`${styles.td}`}>
                        <input
                          type="text"
                          value={row.contribution_name}
                          placeholder="Enter the contribution type"
                          onChange={(e) =>
                            handleChangeTier1(
                              index,
                              "contribution_name",
                              e.target.value
                            )
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className={`${styles.td}`}>
                        <input
                          type="number"
                          value={row.rate === 0 ? "" : row.rate}
                          placeholder="Enter the rate"
                          onChange={(e) =>
                            handleChangeTier1(index, "rate", e.target.value)
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className={`${styles.td} hidden`}>
                        <input
                          type="date"
                          value={row.effective_date}
                          onChange={(e) =>
                            handleChangeTier1(
                              index,
                              "effective_date",
                              e.target.value
                            )
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className=" p-3 flex gap-x-2 justify-center mt-1 hidden">
                        {index === tableDataTier1.length - 1 ? (
                          <>
                            {index !== 0 && (
                              <button
                                className="bg-red-500 text-white px-3 py-[4px]  rounded-sm"
                                onClick={() => handleRemoveRowTier1(index)}
                              >
                                -
                              </button>
                            )}
                            <button
                              className="bg-[#39afd1] text-white px-3 py-[4px] rounded-sm"
                              onClick={handleAddRowTier1}
                            >
                              +
                            </button>
                          </>
                        ) : (
                          <button
                            className="bg-red-500 text-white px-3 py-[4px]   rounded-sm"
                            onClick={() => handleRemoveRowTier1(index)}
                          >
                            -
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <div className="w-full flex justify-center mt-4">
              <button
                className="bg-[#39afd1] text-white px-3 py-2 rounded-sm shadow-md"
                onClick={handleSubmitTier1}
              >
                Save
              </button>
            </div>
          </div>
        </div>

        <div className="w-1/2">
          <div className="max-h-[30vh] p-3 overflow-y-auto bg-white rounded-sm shadow-sm">
            <h1 className="text-[18px] font-bold">Tier2</h1>
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr>
                  <th className={`${styles.th}`}>No</th>
                  <th className={`${styles.th}`}>Contribution Type</th>
                  <th className={`${styles.th}`}>Contribution Rate</th>
                  <th className={`${styles.th} hidden`}>Effective Date</th>
                  <th className={`${styles.th} text-center hidden`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {tableDataTier2 &&
                  tableDataTier2?.length > 0 &&
                  tableDataTier2?.map((row: any, index: any) => (
                    <tr key={index}>
                      <td className={`${styles.td}`}>{index + 1}</td>
                      <td className={`${styles.td}`}>
                        <input
                          type="text"
                          value={row.contribution_name}
                          placeholder="Enter the contribution type"
                          onChange={(e) =>
                            handleChangeTier2(
                              index,
                              "contribution_name",
                              e.target.value
                            )
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className={`${styles.td}`}>
                        <input
                          type="number"
                          value={row.rate === 0 ? "" : row.rate}
                          placeholder="Enter the rate"
                          onChange={(e) =>
                            handleChangeTier2(index, "rate", e.target.value)
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className={`${styles.td} hidden`}>
                        <input
                          type="date"
                          value={row.effective_date}
                          onChange={(e) =>
                            handleChangeTier2(
                              index,
                              "effective_date",
                              e.target.value
                            )
                          }
                          className="border w-[70%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 focus:ring-gray-300 focus:border-gray-500"
                        />
                      </td>
                      <td className=" p-3  gap-x-2 justify-center mt-1 hidden">
                        {index === tableDataTier2.length - 1 ? (
                          <>
                            {index !== 0 && (
                              <button
                                className="bg-red-500 text-white px-3 py-[4px]  rounded-sm"
                                onClick={() => handleRemoveRowTier2(index)}
                              >
                                -
                              </button>
                            )}
                            <button
                              className="bg-[#39afd1] text-white px-3 py-[4px] rounded-sm"
                              onClick={handleAddRowTier2}
                            >
                              +
                            </button>
                          </>
                        ) : (
                          <button
                            className="bg-red-500 text-white px-3 py-[4px]   rounded-sm"
                            onClick={() => handleRemoveRowTier2(index)}
                          >
                            -
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <div className="w-full flex justify-center mt-4">
              <button
                className="bg-[#39afd1] text-white px-3 py-2 rounded-sm shadow-md"
                onClick={handleSubmitTier2}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
      <br />
      <br />
      <ContributionCeiling />
    </div>
  );
};

export default SsnitConfiguration;
