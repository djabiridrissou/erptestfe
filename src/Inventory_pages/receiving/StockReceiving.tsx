import { FaEdit } from "react-icons/fa";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useEffect, useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { useDeleteStockItemMutation } from "../../redux/features/inventory/stock";
import { formatDate4 } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import EditModal from "../../utils/EditModal";
import EditStock from "../stock/EditStock";
import ReceiveItem from "./ReceiveItem";
import { useFetchDistributionLogQuery } from "../../redux/features/finance/issuance";
import { useFetchReceivingLogQuery } from "../../redux/features/inventory/receive";

const StockReceiving = () => {
  PageTitle("Receive Logs | Inventory");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");

  const handleEditPopUp = (bank: any) => {
    setStock(bank);
    setEdit(true);
  };

  const { data: receivingLogData, refetch } = useFetchReceivingLogQuery({
    page,
    limit,
    searchTerm,
    sortField: "createdAt",
    sortOrder: "desc",
    po_id: "",
    created_by: "",
  });

  console.log(receivingLogData);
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

  return (
    <>
      {add && <ReceiveItem setOpen={setAdd} refetch={refetch} />}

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
        Received Stock Records / Receiving Logs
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
              <span className="max-md:hidden">Receive New Item</span>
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
                  GRN NO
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
                <th className={`${styles.wide_tb_th} border`}> Category</th>
                <th className={`${styles.wide_tb_th} border`}>Part No</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Quantity Received
                </th>
                <th className={`${styles.wide_tb_th} border`}>Quantity Rem.</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Unit of messure
                </th>
                <th className={`${styles.wide_tb_th} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th} border`}>Ordered By</th>
                <th className={`${styles.wide_tb_th} border`}>Received By</th>
                <th className={`${styles.wide_tb_th} border`}>PO NO</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Received Location
                </th>
                <th className={`${styles.wide_tb_th} border`}>Updated At</th>
                <th className={`${styles.wide_tb_th} border`}>Status</th>
                <th className={`${styles.th} text-center hidden`}>Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {receivingLogData?.data?.map((item, index) => (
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
                    title={item?.gr_no}
                    style={{
                      position: "sticky",
                      left: 50,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.gr_no}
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
                    title={item?.items[0]?.code?.code}
                    style={{
                      position: "sticky",
                      left: 290,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.items[0]?.code?.code}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.items[0]?.code?.description}
                    style={{
                      position: "sticky",
                      left: 410,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.items[0]?.code?.description}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.items[0]?.code?.category}
                  >
                    {item?.items[0]?.code?.category}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.items[0]?.code?.pat_number}
                  >
                    {item?.items[0]?.code?.pat_number}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.items[0]?.quantity_received}
                  >
                    {item?.items[0]?.quantity_received}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.items[0]?.remaining_quantity}
                  >
                    {item?.items[0]?.remaining_quantity}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.items[0]?.code?.unit_of_measure}
                  >
                    {item?.items[0]?.code?.unit_of_measure}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {item?.supplier_id?.name}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.created_by &&
                      item?.created_by?.firstname +
                        " " +
                        item?.created_by?.lastname}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.items[0]?.received_by &&
                      item?.items[0]?.received_by?.firstname +
                        " " +
                        item?.items[0]?.received_by?.lastname}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {item?.po_id?.po_no}
                  </td>

                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.items[0]?.code?.stock_location}
                  >
                    {item?.items[0]?.code?.stock_location}
                  </td>

                  <td className={`${styles.td} border truncate-25`}>
                    {formatDate4(item?.createdAt)}
                  </td>

                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.items[0]?.code?.stock_location}
                  >
                    {item?.po_id?.status}
                  </td>

                  <td className={`${styles.td} border hidden`}>
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                        title="Edit"
                        onClick={() => handleEditPopUp(item)}
                      >
                        <FaEdit size={14} className="" />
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
            total={receivingLogData?.pagination?.total || 1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default StockReceiving;
