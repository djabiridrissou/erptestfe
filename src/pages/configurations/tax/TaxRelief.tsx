import React, { useEffect, useState } from "react";
import {
  useTaxReliefListQuery,
  useTaxReliefUpdateMutation,
} from "../../../redux/features/configurations/taxApi";
import Loader from "../../../components/Loader";
import { toast } from "react-hot-toast";
import { styles } from "../../../styles";
import { PageTitle } from "../../../utils/PageTitle";

interface TableData {
  name: string;
  amount: number;
}

const TaxRelief: React.FC = () => {
  PageTitle("Tax Relief config | Payroll");

  const [tableData, setTableData] = useState<TableData[]>([
    { name: "", amount: 0 },
  ]);
  const { data: taxData, isLoading: isTaxDataLoading } = useTaxReliefListQuery(
    {}
  );
  const [updateTax] = useTaxReliefUpdateMutation();

  useEffect(() => {
    if (taxData?.data) {
      setTableData([...taxData.data]);
    }
  }, [taxData]);

  const handleAddRow = () => {
    setTableData((prevData) => [...prevData, { name: "", amount: 0 }]);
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
      await updateTax({ tax_exemptions: tableData })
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
        <h1 className="text-[18px] mb-3 font-bold">Tax Relief Configuration</h1>
        <div className="max-h-[50vh] overflow-y-auto bg-white rounded-sm shadow-sm mt-6 p-2">
          <div className="flex justify-end py-1">
            <button
              className="bg-[#39afd1] text-white px-3 py-[4px] rounded-sm"
              onClick={handleAddRow}
            >
              Add Row
            </button>
          </div>
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead}`}>
              <tr>
                <th className={`${styles.th}`}>No</th>
                <th className={`${styles.th}`}>Name</th>
                <th className={`${styles.th}`}>Amount</th>
                <th className={`${styles.th} text-center`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {tableData &&
                tableData.length > 0 &&
                tableData.map((row: any, index: any) => (
                  <tr key={index}>
                    <td className={`${styles.td}`}>{index + 1}</td>
                    <td className={`${styles.td}`}>
                      {/* {row.name} */}
                      <input
                        type="text"
                        value={row.name}
                        placeholder="Enter the relief name"
                        onChange={(e) =>
                          handleChange(index, "name", e.target.value)
                        }
                        className="border w-[100%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 pl-2 focus:ring-gray-300 focus:border-gray-500"
                      />
                    </td>

                    <td className={`${styles.td}`}>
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

                    <td
                      className={`${styles.td} flex gap-x-2 justify-center mt-1`}
                    >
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
            className="bg-[#39afd1] text-white px-4 py-2 rounded-md shadow-sm hover:bg-[#32a0bf]"
            onClick={handleSubmit}
          >
            Save Changes
          </button>
        </div>
      </div>
      <br />
      <br />
    </>
  );
};

export default TaxRelief;
