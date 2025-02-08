import { useParams } from "react-router-dom";
import {
  useDeleteBudgetInputMutation,
  useFetchBreakdownInputQuery,
  useLoadProjectBudgetMutation,
} from "../redux/features/finance/budget";
import { formatNumber } from "../utils/helperFunction";
import { styles } from "../styles";

interface ItemData {
  description: string;
  naturalCode: string;
  manHours: number;
  account_sub_sub_item_id: string;
  total: number | string;
  estimates: {
    title: string;
    total: number;
    _id: string;
  }[];
  in_first_section: boolean;
  _id: string;
}

const BreakdownInput = () => {
  const { id: project_id } = useParams();

  const { data, refetch, isLoading } = useFetchBreakdownInputQuery({
    project_id,
  });

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div>
      <div hidden={data?.data.length > 0}>
        <UploadBudgetBreakdownInput refetch={refetch} />
      </div>
      <div hidden={data?.data.length == 0}>
        <ItemTable refetch={refetch} />
      </div>
    </div>
  );
};

const ItemTable = ({ refetch }) => {
  const { id: project_id } = useParams();

  const { data } = useFetchBreakdownInputQuery({ project_id });
  const [
    deleteBudgetInput,
    { data: deletedInput, isLoading, isSuccess, error },
  ] = useDeleteBudgetInputMutation();

  // Get the unique estimate titles from the data
  const estimateTitles = Array.from(
    new Set(
      data?.data[0]?.sections?.firstSection?.items?.flatMap((item) =>
        item.estimates.map((e) => e.title)
      )
    )
  );

  // Calculate the sub-total
  const firstSectionSubTotal =
    data?.data[0]?.sections?.firstSection?.items?.reduce((acc, item) => {
      item?.estimates?.forEach((estimate) => {
        acc[estimate.title] = (acc[estimate.title] || 0) + estimate.total;
      });
      return acc;
    }, {} as { [key: string]: number });

  // Calculate the second sub-total
  const secondSectionSubTotal =
    data?.data[0]?.sections?.secondSection?.items?.reduce((acc, item) => {
      item?.estimates?.forEach((estimate) => {
        acc[estimate.title] = (acc[estimate.title] || 0) + estimate.total;
      });
      return acc;
    }, {} as { [key: string]: number });

  // Calculate the tender price total
  const calculateTenderPriceTotal = (
    firstSubTotal: { [key: string]: number },
    secondSubTotal: { [key: string]: number }
  ) => {
    return Object.keys({ ...firstSubTotal, ...secondSubTotal }).reduce(
      (acc, key) => {
        acc[key] = (firstSubTotal[key] || 0) + (secondSubTotal[key] || 0);
        return acc;
      },
      {} as { [key: string]: number }
    );
  };

  const firstSectionBudgetTotal =
    data && data?.data[0]?.sections?.firstSection?.total;

  const secondSectionBudgetTotal =
    data && data?.data[0]?.sections?.secondSection?.total;

  // Example usage
  const tenderPriceTotal = calculateTenderPriceTotal(
    firstSectionSubTotal,
    secondSectionSubTotal
  );

  const handleDeleteBudgetInput = async () => {
    const result = await Swal.fire({
      title: "Remove Budget Inpt",
      text: "Are you sure you want to delete this budget input? This action cannot be undone.",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#FF0000",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteBudgetInput({ project_id });
    }
  };

  useEffect(() => {
    if (isSuccess) {
      const message = `${deletedInput?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
      refetch();
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  return (
    <div className="bg-white p-2 mb-3">
      <h1 className="text-lg mb-3 font-medium text-black"> Budget Breakdown</h1>

      <div className="flex justify-end items-center gap-2 mb-2">
        <button
          className={`${styles.primary_button} text-sm gap-1 bg-red-500 focus:ring-red-800 hover:bg-red-800`}
          onClick={() => handleDeleteBudgetInput()}
          title="Delete Budget Input"
        >
          <FaTrash size={12} />
          <span className="max-md:hidden">Delete Budget Input</span>
        </button>
      </div>

      <div className="table-wrapper max-h-[58vh] overflow-auto bg-white rounded-sm shadow-sm">
        <table className={`${styles.table} border-collapse`}>
          <thead className={`${styles.thead} text-xs`}>
            <tr>
              <th
                className={`${styles.wide_tb_th} border`}
                style={{
                  position: "sticky",
                  left: 0,
                  zIndex: 20,
                  background: "#fff",
                }}
              >
                Description
              </th>
              <th
                className={`${styles.wide_tb_th} border`}
                style={{
                  position: "sticky",
                  left: 120,
                  zIndex: 10,
                  background: "#fff",
                }}
              >
                Cost Code
              </th>
              <th
                className={`${styles.wide_tb_th} border`}
                style={{
                  position: "sticky",
                  left: 240,
                  zIndex: 10,
                  background: "#fff",
                }}
              >
                Total Man Hours
              </th>
              <th
                className={`${styles.wide_tb_th} border text-center`}
                style={{
                  position: "sticky",
                  left: 360,
                  zIndex: 10,
                  background: "#fff",
                }}
              >
                Budget Total ($)
              </th>
              {estimateTitles?.map((title: any, i) => (
                <th
                  key={i}
                  className={`${styles.wide_tb_th} border text-[red] text-center`}
                >
                  {title} ($)
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="text-xs">
            {data?.data[0]?.sections?.firstSection?.items?.map(
              (item: ItemData, i: number) => (
                <tr
                  key={item._id}
                  className={`${
                    i % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 hover:cursor-pointer `}
                >
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 0,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                    }}
                  >
                    {item.description}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 120,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                    }}
                  >
                    {item.naturalCode}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 240,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                      textAlign: "right",
                    }}
                  >
                    {formatNumber(item?.manHours) || "-"}
                  </td>
                  <td
                    className="p-2 border text-right"
                    style={{
                      position: "sticky",
                      left: 360,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                      textAlign: "right",
                    }}
                  >
                    {formatNumber(item?.total) || "-"}
                  </td>
                  {estimateTitles?.map((title) => {
                    const estimate = item.estimates.find(
                      (e) => e.title === title
                    );
                    return (
                      <td
                        key={`${item._id}-${title}`}
                        className="p-2 border text-right"
                      >
                        {estimate?.total ? formatNumber(estimate?.total) : "-"}
                      </td>
                    );
                  })}
                </tr>
              )
            )}
          </tbody>
          {/* the first section sub total tbody */}
          <tbody>
            <tr className="border-2 border-y-[#d1d5db] font-medium bg-amber-50">
              <td
                className={`${styles.td} border  text-base`}
                style={{
                  position: "sticky",
                  left: 0,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              >
                Sub Total
              </td>
              <td
                className={`${styles.td} text-right border text-base`}
                style={{
                  position: "sticky",
                  left: 120,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              ></td>
              <td
                className={`${styles.td} text-right border text-base`}
                style={{
                  position: "sticky",
                  left: 240,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              ></td>
              <td
                className={`${styles.td} text-right border  text-base`}
                style={{
                  position: "sticky",
                  left: 360,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              >
                {formatNumber(firstSectionBudgetTotal)}
              </td>
              {estimateTitles.map((title: any) => (
                <td
                  key={`footer-${title}`}
                  className="p-2 border text-right  text-base"
                >
                  {formatNumber(firstSectionSubTotal[title]) || "0.00"}
                </td>
              ))}
            </tr>
          </tbody>

          {/* second section */}
          <tbody className="text-xs">
            {data?.data[0]?.sections?.secondSection?.items?.map(
              (item: ItemData, i: number) => (
                <tr key={item._id}>
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 0,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                    }}
                  >
                    {item.description}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 120,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                    }}
                  >
                    {item.naturalCode}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 240,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                      textAlign: "right",
                    }}
                  >
                    {formatNumber(item?.manHours) || "-"}
                  </td>
                  <td
                    className="p-2 border text-right"
                    style={{
                      position: "sticky",
                      left: 360,
                      zIndex: 10,
                      background: i % 2 == 0 ? "#fff" : "#f9fafb",
                      textAlign: "right",
                    }}
                  >
                    {formatNumber(item.total) || "-"}
                  </td>
                  {estimateTitles?.map((title) => {
                    const estimate = item.estimates.find(
                      (e) => e.title === title
                    );
                    return (
                      <td
                        key={`${item._id}-${title}`}
                        className="p-2 border text-right"
                      >
                        {estimate?.total ? formatNumber(estimate?.total) : "-"}
                      </td>
                    );
                  })}
                </tr>
              )
            )}
          </tbody>

          {/* the second section sub total tbody */}
          <tbody>
            <tr className="border-2 border-y-[#d1d5db] font-medium bg-amber-50">
              <td
                className={`${styles.td} border  text-base`}
                style={{
                  position: "sticky",
                  left: 0,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              >
                Sub Total
              </td>
              <td
                className={`${styles.td} text-right border  text-base`}
                style={{
                  position: "sticky",
                  left: 120,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              ></td>
              <td
                className={`${styles.td} text-right border  text-base`}
                style={{
                  position: "sticky",
                  left: 240,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              ></td>
              <td
                className={`${styles.td} text-right border text-base`}
                style={{
                  position: "sticky",
                  left: 360,
                  zIndex: 10,
                  background: "#fffbeb",
                }}
              >
                {formatNumber(secondSectionBudgetTotal)}
              </td>
              {estimateTitles.map((title: any) => (
                <td
                  key={`footer-${title}`}
                  className="p-2 border text-right text-base"
                >
                  {formatNumber(secondSectionSubTotal[title]) || "0.00"}
                </td>
              ))}
            </tr>
          </tbody>

          {/* Tender price total row */}
          <tbody>
            <tr className="border-4 border-y-[#d1d5db] font-bold bg-green-50">
              <th
                className={`${styles.td} border text-base`}
                style={{
                  position: "sticky",
                  left: 0,
                  zIndex: 10,
                  background: "#f0fdf4",
                }}
              >
                Tender Price Total
              </th>
              <td
                className={`${styles.td} border text-base`}
                style={{
                  position: "sticky",
                  left: 120,
                  zIndex: 10,
                  background: "#f0fdf4",
                }}
              ></td>
              <td
                className={`${styles.td} border text-base`}
                style={{
                  position: "sticky",
                  left: 240,
                  zIndex: 10,
                  background: "#f0fdf4",
                }}
              ></td>
              <td
                className={`${styles.td} text-right border  text-base`}
                style={{
                  position: "sticky",
                  left: 360,
                  zIndex: 10,
                  background: "#f0fdf4",
                }}
              >
                {formatNumber(data?.data[0]?.sections?.grandTotal)}
              </td>
              {estimateTitles.map((title: any) => (
                <td
                  key={`tender-price-${title}`}
                  className="p-2 border text-right  text-base"
                >
                  {formatNumber(tenderPriceTotal[title]) || "0.00"}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

import { useEffect, useState } from "react";
import { IoCloudUploadOutline } from "react-icons/io5";
import Swal from "sweetalert2";
import { FaTrash } from "react-icons/fa";
import Loader from "../components/Loader";

const UploadBudgetBreakdownInput = ({ refetch }) => {
  const { id: project_id } = useParams();

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const [loadProjectBudget, { data, isSuccess, error }] =
    useLoadProjectBudgetMutation();

  // Handle file input change
  const handleFileChange = (event) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  // Handle drag events
  const handleDrag = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.type === "dragenter" || event.type === "dragover") {
      setDragActive(true);
    } else if (event.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle drop event
  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
      console.log("Dropped file: ", files[0]);
    }
  };

  // Trigger file input on click
  const handleFileInputClick = () => {
    document.getElementById("file-input").click();
  };

  const handleRestoreBackup = async (selectedFile: any) => {
    const result = await Swal.fire({
      title: "Load Project Budget",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#39afd1",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Load",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("project_id", project_id);

      await loadProjectBudget(formData);
    }
  };

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Completed";
      const { errors, data: uploadedData } = data;

      // Construct message for failed records
      const failedMessage = errors.map((item) => `${item}`).join("<br><hr>");

      let additionalMessage = ""; // Initialize an empty message for additional instructions

      if (errors.length > 0) {
        additionalMessage = `
  <br><br>
  <strong>Attention:</strong> Please ensure the following:
  <ul>
    <li>All cost codes are available in the chart of accounts cost codes.</li>
    <li>Assign cost codes to any budget lines that currently lack them.</li>
  </ul>
  After making the necessary adjustments, delete the budget entry and try loading it again.
`;
      }

      const outcome = `
<strong>Budget Lines Processed: </strong>${
        uploadedData?.items?.length || "Not Defined"
      }<br><br>
<strong>Budget Lines Unprocessed: </strong>${errors?.length}<br>
${failedMessage || ""}
${additionalMessage}
`;

      Swal.fire({
        title: message,
        icon: "success",
        html: outcome,
        // timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
      setSelectedFile(null);
      refetch();
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  return (
    <>
      <div className="pt-4 px-2">
        <div className="flex justify-center w-full">
          <div className="flex-col justify-center py-[100px]">
            <div className="mb-3 flex justify-center">
              <h1 className="text-[18px] font-semibold">
                Upload Project Budget
              </h1>
            </div>

            <div
              className={`w-[1200px] sm:w-[1000px] h-[200px] gap-y-3 flex flex-col items-center border-dashed border border-separate border-green-700 py-[65px] ${
                dragActive ? "bg-green-100" : ""
              }`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={handleFileInputClick}
            >
              <IoCloudUploadOutline
                size={18}
                color="#39afd1"
                className="animate-bounce"
              />
              <p className="text-green-700">
                Click to choose a project budget file or drag it here
              </p>
              <input
                type="file"
                id="file-input"
                accept=".xlsx, .csv, .xls"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {/* File Preview Section */}
            {selectedFile && (
              <div className="mt-4 flex flex-col items-center border rounded-md p-4 bg-gray-50">
                <h2 className="text-base font-medium">Selected File:</h2>
                <p className="text-sm mt-2">Name: {selectedFile.name}</p>
                <p className="text-sm">
                  Size: {(selectedFile.size / 1024).toFixed(2)} KB
                </p>
              </div>
            )}

            <div className="flex justify-center mt-4 gap-x-8">
              <button
                className="flex items-center justify-center bg-[#39afd1] text-white py-[7.2px] px-[14.4px] max-md:px-[10px] shadow-md rounded-sm focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] disabled:bg-gray-200 transition-all duration-300"
                disabled={!selectedFile}
                onClick={() => handleRestoreBackup(selectedFile)}
              >
                <span className="max-md:hidden flex">Load Budget</span>
              </button>
              <button
                className="flex items-center justify-center bg-[#39afd1] text-white py-[7.2px] px-[14.4px] max-md:px-[10px] shadow-md rounded-sm focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] transition-all duration-300"
                onClick={() => setSelectedFile(null)} // Reset the form by clearing the selected file
              >
                <span className="max-md:hidden flex">Reset the Form</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BreakdownInput;
