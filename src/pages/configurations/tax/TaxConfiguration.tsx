import React, { useEffect, useState } from "react";
import {
  useTaxListQuery,
  useTaxUpdateMutation,
  useCasualWorkerTaxListQuery,
  useCasualWorkerUpdateMutation,
} from "../../../redux/features/configurations/taxApi";
import Loader from "../../../components/Loader";
import { toast } from "react-hot-toast";
import { styles } from "../../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";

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
        <div className="max-h-[50vh] overflow-y-auto bg-white rounded-sm shadow-sm mt-12 p-2">
          <h2 className="text-[18px] mb-4 font-semibold">PAYE Tax Rates </h2>
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead}`}>
              <tr>
                <th className={`${styles.th}`}>No</th>
                <th className={`${styles.th}`}>Name</th>
                <th className={`${styles.th}`}>Amount</th>
                <th className={`${styles.th}`}>Rate</th>
                <th className={`${styles.th} hidden`}>Start Date</th>
                <th className={`${styles.th} hidden`}>End Date</th>
                <th className={`${styles.th} text-center`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {tableData &&
                tableData.length > 0 &&
                tableData.map((row: any, index: any) => (
                  <tr key={index}>
                    <td className={`${styles.td}`}>{index + 1}</td>
                    <td className={`${styles.td}`}>{row.name}</td>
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
                    <td className={`${styles.td}`}>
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
                    <td className={`${styles.td} hidden`}>
                      <input
                        type="date"
                        value={row.start_date}
                        onChange={(e) =>
                          handleChange(index, "start_date", e.target.value)
                        }
                        className="border w-[100%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 focus:ring-gray-300 focus:border-gray-500"
                      />
                    </td>
                    <td className={`${styles.td} hidden`}>
                      <input
                        type="date"
                        value={row.end_date}
                        onChange={(e) =>
                          handleChange(index, "end_date", e.target.value)
                        }
                        className="border w-[100%] border-gray-300 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.3px] p-1 focus:ring-gray-300 focus:border-gray-500"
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

      <CasualWorkerTaxConfiguration />
    </>
  );
};

const CasualWorkerTaxConfiguration = () => {
  const { data: casualData } = useCasualWorkerTaxListQuery({});
  const [updateCasualWorkerTax] = useCasualWorkerUpdateMutation();

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      casual_worker_tax: (casualData?.data as number) || 0.05,
    },
    validationSchema: Yup.object({
      casual_worker_tax: Yup.number().required(
        "Casual worker tax multiplier is required"
      ),
    }),
    onSubmit: async ({ casual_worker_tax }) => {
      Swal.fire({
        title: "Confirm Update",
        text: `Do you want to update the casual worker tax rate? This change will directly affect tax calculations for all casual workers`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#727cf5",
        cancelButtonColor: "#6b6a66",
        confirmButtonText: "Yes, update it!",
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await updateCasualWorkerTax({ casual_worker_tax });
            Swal.fire(
              "Success!",
              "Casual worker tax rate updated successfully. Tax calculations for casual workers have been adjusted accordingly.",
              "success"
            );
          } catch (error) {
            Swal.fire(
              "Error!",
              "Failed to update casual worker rate.",
              "error"
            );
          }
        }
      });
    },
  });

  const { values, handleChange, handleBlur, touched, errors, handleSubmit } =
    formik;

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      <form onSubmit={handleSubmit}>
        <h2 className="text-[18px] mb-4 font-semibold">
          Casual Worker Tax Rate
        </h2>
        <div className="mb-4">
          <label
            htmlFor="casual_worker_tax"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Enter Casual Worker Tax Rate
          </label>
          <input
            type="number"
            id="casual_worker_tax"
            name="casual_worker_tax"
            value={values.casual_worker_tax}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`border p-2 w-[50%] rounded-md ${
              touched.casual_worker_tax && errors.casual_worker_tax
                ? "border-red-500"
                : "border-gray-300"
            } focus:outline-none focus:ring-2 focus:ring-gray-300`}
          />
          {touched.casual_worker_tax && errors.casual_worker_tax ? (
            <div className="text-red-500 text-sm mt-2">
              {errors.casual_worker_tax}
            </div>
          ) : null}
        </div>
        <button
          type="submit"
          className="bg-[#39afd1] text-white px-4 py-2 rounded-md shadow-sm hover:bg-[#32a0bf]"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
};

export default TaxConfiguration;
