import { FaEdit, FaFile } from "react-icons/fa";
import { Select } from "antd";
const { Option } = Select;
import CustomModal from "../utils/CustomModal";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useEffect, useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../styles";
import { PageTitle } from "../utils/PageTitle";
import {
  useDeleteStockItemMutation,
  useFetchStockItemsQuery,
} from "../redux/features/inventory/stock";
import {
  formatDate2,
  formatNumber,
  getSupplierNames,
} from "../utils/helperFunction";
import Swal from "sweetalert2";
import EditModal from "../utils/EditModal";
// import AddStock from "./AddStock";
import LoadAssets from "./LoadAssets";
import { useFetchAssetItemsQuery } from "../redux/features/finance/assets";
// import EditStock from "./EditStock";

const AssetRegister = () => {
  PageTitle("Stock | Inventory");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [load, setLoad] = useState(false);
  const [stock, setStock] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [project_id, setProjectId] = useState("");

  const handleEditPopUp = (bank: any) => {
    setStock(bank);
    setEdit(true);
  };

  const { data: assetRegisterData, refetch } = useFetchAssetItemsQuery({
    page,
    limit,
    searchTerm,
    project_id,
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

  return (
    <>
      {/* {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddStock}
          refetch={refetch}
          big={true}
        />
      )} */}

      {load && (
        <CustomModal
          open={add}
          setOpen={setLoad}
          Component={LoadAssets}
          refetch={refetch}
        />
      )}

      {/* {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
        //   Component={EditStock}
          itemData={stock}
          refetch={refetch}
          big={true}
        />
      )} */}

      <div className="bg-white mt-5 p-4">
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-1 items-center">
            <span className="max-md:hidden">Show</span>
            <select
              name="limit"
              id="limit"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className={`${styles.limit_select}`}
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
          <div className="items-center gap-2 hidden">
            <button
              className={`${styles.primary_button} text-xs`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Add</span>
            </button>
            <button
              className={`${styles.primary_button}`}
              onClick={() => setLoad(true)}
            >
              <FaFile size={15} />
              <span className="ml-2 max-md:hidden font-medium">Load</span>
            </button>
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={styles.th}>No</th>
                <th className={`${styles.wide_tb_th} border`}>Asset Code</th>
                <th className={`${styles.wide_tb_th} border !min-w-[270px]`}>Asset Name</th>
                <th className={`${styles.wide_tb_th} border`}>Category</th>
                <th className={`${styles.wide_tb_th} border`}>Sub Category</th>
                <th className={`${styles.wide_tb_th} border`}>Location</th>
                <th className={`${styles.wide_tb_th} border`}>Department</th>
                <th className={`${styles.wide_tb_th} border`}>Purchase Date</th>
                <th className={`${styles.wide_tb_th} border text-right`}>
                  Purchase Price
                </th>
                <th className={`${styles.wide_tb_th} border`}>Current Value</th>
                <th className={`${styles.wide_tb_th} border`}>Date Received</th>
                <th className={`${styles.wide_tb_th} border`}>Status</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Warrant Expiry
                </th>
                <th className={`${styles.wide_tb_th} border`}>Useful Life</th>
                <th className={`${styles.wide_tb_th} border`}>Serial No.</th>
                <th className={`${styles.wide_tb_th} border`}>Created At</th>
                <th className={`${styles.wide_tb_th} border`}>Updated At</th>
                <th className={`${styles.th} text-center`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assetRegisterData?.data?.map((item, index) => (
                <tr
                  // onClick={() => handleViewDetails(item)}
                  key={index}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 hover:cursor-pointer `}
                >
                  <td className={`${styles.td} border`}>
                    {(page - 1) * limit + index + 1}
                  </td>
                  <td className={`${styles.td} border`}>
                    {`${item?.asset_code || ""}`}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>{item?.asset_name}</td>
                  <td className={`${styles.td} border`}>{item?.category}</td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.sub_category}
                  >
                    {item?.sub_category}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {item?.location}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.department}
                  >
                    {item?.department}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.purchase_date}
                  </td>
                  <td className={`${styles.td} border text-right`}>
                    {formatNumber(item?.purchase_price) || "0.00"}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.current_value}
                  </td>
                  <td className={`${styles.td} border`}>
                    {formatDate2(item?.date_received)}
                  </td>
                  <td className={`${styles.td} border `}>
                    {item?.status}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.maximum_stock_level}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.useful_life}
                  >
                    {item?.useful_life}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.serial_no}
                  >
                    {item?.serial_no}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {formatDate2(item?.createdAt)}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {formatDate2(item?.updatedAt)}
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
                        className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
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
            total={
              assetRegisterData?.pagination &&
              assetRegisterData?.pagination?.total
            }
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default AssetRegister;
