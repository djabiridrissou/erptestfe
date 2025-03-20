import { FaEdit } from "react-icons/fa";
import {
  AiFillDelete,
  AiOutlineFilePdf,
  AiOutlineSearch,
} from "react-icons/ai";
import { Pagination } from "antd";
import { useEffect, useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { useDeleteStockItemMutation } from "../../redux/features/inventory/stock";
import { formatDate4, formatNumber } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import EditModal from "../../utils/EditModal";
import EditStock from "../stock/EditStock";
import IssueItem from "./IssueItem";
import { useFetchDistributionLogQuery } from "../../redux/features/finance/issuance";
import axios from "axios";

const StockIssuance = () => {
  PageTitle("Issuance | Inventory");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const handleEditPopUp = (bank: any) => {
    setStock(bank);
    setEdit(true);
  };

  const { data: distributionLogData, refetch } = useFetchDistributionLogQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
  });

  const [
    deleteProduct,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useDeleteStockItemMutation();

  const handleDeleteButtonClick = async (item: any) => {
    const result = await Swal.fire({
      title: "Delete Item",
      text: `Are you sure you want to delete the ${item.description} item?.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteProduct({ id: item?._id });
      refetch();
    }
  };

  useEffect(() => {
    if (isDeletingSuccess) {
      const message = `${deletedData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
    }
    if (deletionError) {
      if ("data" in deletionError) {
        const errorData = deletionError as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isDeletingSuccess, deletionError]);

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const viewDocument = async (id) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
        }/issuance/documents?id=${id}`,
        { withCredentials: true }
      );

      const documents = response?.data?.data;

      if (documents && documents.length > 0) {
        let delay = 0;

        documents.forEach((doc, index) => {
          const { base64, mimeType } = doc;

          if (base64) {
            try {
              // Check if base64 includes a data URL prefix and remove it if necessary
              let base64Data = base64;
              if (base64.includes(",")) {
                base64Data = base64.split(",")[1];
              }

              // Sanitize base64 string by removing invalid characters
              const sanitizedBase64 = base64Data.replace(
                /[^A-Za-z0-9+/=]/g,
                ""
              );

              // Ensure the base64 string length is a multiple of 4 (for correct padding)
              const paddedBase64 = sanitizedBase64.padEnd(
                Math.ceil(sanitizedBase64.length / 4) * 4,
                "="
              );

              // Convert base64 to binary data
              const byteCharacters = atob(paddedBase64);
              const byteNumbers = new Array(byteCharacters.length);
              for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
              }
              const byteArray = new Uint8Array(byteNumbers);

              // Create a Blob and open the document
              const blob = new Blob([byteArray], {
                type: mimeType || "application/pdf",
              });
              const blobUrl = URL.createObjectURL(blob);

              // Add a small delay between opening documents
              setTimeout(() => {
                window.open(
                  blobUrl,
                  "DocumentPopup" + index,
                  "width=800,height=900,scrollbars=yes,resizable=yes"
                );
                // Cleanup Blob URL
                setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
              }, delay);

              // Increment delay for the next document
              delay += 500; // 500ms delay between popups
            } catch (decodeError) {
              console.error(
                `Failed to process document ${doc.id}:`,
                decodeError
              );
              Swal.fire({
                title: "Invalid Document",
                text: `The document ${doc.id} could not be opened due to encoding issues.`,
                icon: "warning",
                confirmButtonColor: "#727cf5",
                showConfirmButton: true,
              });
            }
          } else {
            console.warn(
              `Document content for ${doc.id || "unknown"} is missing.`
            );
          }
        });
      } else {
        Swal.fire({
          title: "No Documents",
          text: "No documents are available for this requisition.",
          icon: "info",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Oops...",
        text: error?.response?.data?.error
          ? error?.response?.data?.error
          : "Something went wrong!",
        icon: "error",
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
      console.error("Failed to fetch document content:", error);
    }
  };

  return (
    <>
      {add && <IssueItem setOpen={setAdd} refetch={refetch} />}

      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditStock}
          itemData={stock}
          refetch={refetch}
          big={true}
        />
      )}

      <h1 className="text-black font-bold px-4 mt-2 text-base uppercase">
        Issued Stock Records / Distribution Logs
      </h1>
      <div className="bg-white mt-5 p-4">
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-1 items-center">
            <span className="max-md:hidden">Show</span>
            <select
              name="limit"
              id="limit"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className={`text-[14px] px-[1rem] py-[0.2rem] border border-gray-400 rounded-[0.25rem] shadow-md placeholder-[#8391a2] focus:ring-[0.3px] focus:ring-gray-300 focus:border-gray-500`}
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="max-md:hidden">entries</span>
          </div>
          <div className="flex relative w-[25%] max-md:w-[55%]">
            <input
              type="text"
              name="search"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
              placeholder="Search..."
              className={`w-full px-[1rem] border border-gray-300 rounded-md shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#39afd1] focus:border-transparent transition duration-200`}
            />
            <AiOutlineSearch
              size={18}
              className="absolute right-3 top-[50%] transform -translate-y-1/2 text-gray-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              className={`${styles.primary_button} text-xs`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Issue New Item</span>
            </button>
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th
                  className={styles.th}
                  style={{
                    position: "sticky",
                    left: 0,
                    zIndex: 10,
                    background: "#f4f4f5",
                  }}
                >
                  No
                </th>
                <th
                  className={`${styles.wide_tb_th} border`}
                  style={{
                    position: "sticky",
                    left: 50,
                    zIndex: 10,
                    background: "#f4f4f5",
                  }}
                >
                  IS NO
                </th>
                <th
                  className={`${styles.wide_tb_th} border`}
                  style={{
                    position: "sticky",
                    left: 170,
                    zIndex: 10,
                    background: "#f4f4f5",
                  }}
                >
                  Date
                </th>
                <th
                  className={`${styles.wide_tb_th} border`}
                  style={{
                    position: "sticky",
                    left: 290,
                    zIndex: 10,
                    background: "#f4f4f5",
                  }}
                >
                  Item Code
                </th>
                <th
                  className={`${styles.wide_tb_th} border`}
                  style={{
                    position: "sticky",
                    left: 410,
                    zIndex: 10,
                    background: "#f4f4f5",
                  }}
                >
                  Description
                </th>
                <th className={`${styles.wide_tb_th2} border`}>Qty Issued</th>
                <th className={`${styles.wide_tb_th2} border`}>Qty Returned</th>
                <th className={`${styles.wide_tb_th2} border`}>Net Issued</th>
                <th className={`${styles.wide_tb_th2} border bg-green-700 text-white font-extrabold`}>Net Amount($)</th>
                <th className={`${styles.th} border`}>UOM</th>
                <th className={`${styles.wide_tb_th} border`}>Issued By</th>
                <th className={`${styles.wide_tb_th} border`}>Issued To</th>
                <th className={`${styles.wide_tb_th} border`}>Cost Center</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Project/Work Front
                </th>
                <th className={`${styles.wide_tb_th} border`}>
                  Stock Location
                </th>
                <th className={`${styles.wide_tb_th2} text-center border`}>
                  Document
                </th>
                <th className={`${styles.th} text-center hidden`}>Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {distributionLogData?.data?.map((item, index) => (
                <tr
                  key={index}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 hover:cursor-pointer `}
                >
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 0,
                      zIndex: 12,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {(page - 1) * limit + index + 1}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    style={{
                      position: "sticky",
                      left: 50,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.issuance_no}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.address}
                    style={{
                      position: "sticky",
                      left: 170,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {formatDate4(item?.createdAt)}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    title={item?.product_id?.code}
                    style={{
                      position: "sticky",
                      left: 290,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.product_id?.code}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.product_id?.description}
                    style={{
                      position: "sticky",
                      left: 410,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.product_id?.description}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.quantity_issued}
                  >
                    {item?.quantity_issued}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.quantity_returned}
                  >
                    {item?.quantity_returned}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.net_issued}
                  >
                    {item?.net_issued}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25 bg-green-700 text-white font-extrabold`}
                    title={item.net_amount}
                  >
                    {formatNumber(item?.net_amount) ?? "-"}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {item?.product_id?.unit_of_measure}
                  </td>
                
                  <td className={`${styles.td} border`}>
                    {item?.issued_by &&
                      item?.issued_by?.firstname +
                        " " +
                        item?.issued_by?.lastname}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.issued_to?.firstname +
                      " " +
                      item?.issued_to?.lastname +
                      " " +
                      item?.issued_to?.other_names}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.issued_to?.entity_id &&
                      `${item?.issued_to?.entity_id?.name} - (${item?.issued_to?.entity_id?.naturalCode})`}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={
                      item?.work_front?.description +
                      " " +
                      item?.work_front?.project_code
                    }
                  >
                    {item?.work_front &&
                      item?.work_front?.description +
                        " " +
                        item?.work_front?.project_code}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {item?.product_id?.stock_location}
                  </td>
                  <td className={`${styles.td} border`}>
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                        title="View Document"
                        onClick={() => viewDocument(item?._id)}
                      >
                        <AiOutlineFilePdf size={14} /> Docs
                      </span>
                    </span>
                  </td>

                  <td className={`${styles.td} border hidden`}>
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                        title="Edit"
                        onClick={() => handleEditPopUp(item)}
                      >
                        <FaEdit size={14} className="" /> Edit
                      </span>
                      <span
                        className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] hidden justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                        title="Delete"
                        onClick={() => handleDeleteButtonClick(item)}
                      >
                        <AiFillDelete size={14} />
                      </span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex  mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={distributionLogData?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default StockIssuance;
