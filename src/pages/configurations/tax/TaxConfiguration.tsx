import React, { useEffect, useState } from "react";
import {
  useTaxListQuery,
  useTaxUpdateMutation,
} from "../../../redux/features/configurations/taxApi";
import Loader from "../../../components/Loader";
import { toast } from "react-hot-toast";
import { styles } from "../../../styles";

interface TableData {
  name: string;
  amount: number;
  rate: number;
  start_date: string;
  end_date: string;
}

const TaxConfiguration: React.FC = () => {
  const [tableData, setTableData] = useState<TableData[]>([
    { name: "Next", amount: 0, rate: 0, start_date: "", end_date: "" },
  ]);
  const { data: taxData, isLoading: isTaxDataLoading } = useTaxListQuery({});
  const [updateTax] = useTaxUpdateMutation();

  useEffect(() => {
    if (taxData?.data) {
      setTableData([...taxData.data]);
    }
  }, [taxData]);

  const handleAddRow = () => {
    setTableData((prevData) => [
      ...prevData,
      { name: "Next", amount: 0, rate: 0, start_date: "", end_date: "" },
    ]);
  };

  const handleRemoveRow = (index: number) => {
    setTableData((prevData) => {
      const updatedData = [...prevData];
      updatedData.splice(index, 1);
      return updatedData;
    });
  };

  const handleChange = (
    index: number,
    key: keyof TableData,
    value: string | number
  ) => {
    setTableData((prevData) => {
      const updatedData = [...prevData];
      updatedData[index] = { ...updatedData[index], [key]: value };
      return updatedData;
    });
  };

  const handleSubmit = async () => {
    try {
      await updateTax({ tax: tableData })
        .unwrap()
        .then((res) => {
          toast.success(res?.message);
        });
    } catch (error) {
      console.log(error);
    }
  };

  if (isTaxDataLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="pt-4 px-2">
        <h1 className="text-[18px] mb-3 font-bold">Tax Configuration</h1>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm mt-12">
          <table className="table-auto w-full bg-white">
            <thead className="sticky -top-1 text-[14.4px] z-[9] bg-slate-100">
              <tr>
                <th className={`text-center`}>No</th>
                <th className={`${styles.wide_tb_th}`}>Name</th>
                <th className={`${styles.wide_tb_th}`}>Amount</th>
                <th className={`${styles.wide_tb_th}`}>Rate</th>
                <th className={`${styles.wide_tb_th}`}>Start Date</th>
                <th className={`${styles.wide_tb_th}`}>End Date</th>
                <th className={``}>Action</th>
              </tr>
            </thead>
            <tbody>
              {tableData &&
                tableData.length > 0 &&
                tableData.map((row: any, index: any) => (
                  <tr key={index}>
                    <td className="text-center p-3">{index + 1}</td>
                    <td className="text-center p-3">{row.name}</td>
                    <td className="text-center p-3">
                      <input
                        type="number"
                        value={row.amount}
                        placeholder="Enter the amount"
                        onChange={(e) =>
                          handleChange(index, "amount", e.target.valueAsNumber)
                        }
                        className="border w-[100%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                      />
                    </td>
                    <td className="text-center p-3">
                      <input
                        type="number"
                        value={row.rate}
                        placeholder="Enter the rate"
                        onChange={(e) =>
                          handleChange(index, "rate", e.target.valueAsNumber)
                        }
                        className="border w-[100%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                      />
                    </td>
                    <td className="text-center p-3">
                      <input
                        type="date"
                        value={row.start_date}
                        onChange={(e) =>
                          handleChange(index, "start_date", e.target.value)
                        }
                        className="border w-[100%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 focus:ring-gray-300 focus:border-gray-500"
                      />
                    </td>
                    <td className="text-center p-3">
                      <input
                        type="date"
                        value={row.end_date}
                        onChange={(e) =>
                          handleChange(index, "end_date", e.target.value)
                        }
                        className="border w-[100%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 focus:ring-gray-300 focus:border-gray-500"
                      />
                    </td>
                    <td className=" p-3 flex gap-x-2 justify-center mt-1">
                      {index === tableData.length - 1 ? (
                        <>
                          {index !== 0 && (
                            <button
                              className="bg-red-500 text-white px-3 py-[4px]  rounded-sm"
                              onClick={() => handleRemoveRow(index)}
                            >
                              -
                            </button>
                          )}
                          <button
                            className="bg-[#39afd1] text-white px-3 py-[4px] rounded-sm"
                            onClick={handleAddRow}
                          >
                            +
                          </button>
                        </>
                      ) : (
                        <button
                          className="bg-red-500 text-white px-3 py-[4px]   rounded-sm"
                          onClick={() => handleRemoveRow(index)}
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
            onClick={handleSubmit}
          >
            Save
          </button>
        </div>
      </div>
    </>
  );
};

export default TaxConfiguration;
