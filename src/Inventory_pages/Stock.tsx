import { FaEdit } from "react-icons/fa";
import CustomModal from "../utils/CustomModal";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useEffect, useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../styles";
import AddCategory from "./AddCategory";
import { PageTitle } from "../utils/PageTitle";
import AddStock from "./AddStock";
import {
  useDeleteStockItemMutation,
  useFetchStockItemsQuery,
} from "../redux/features/inventory/stock";
import { formatDate2 } from "../utils/helperFunction";
import Swal from "sweetalert2";
import EditModal from "../utils/EditModal";
import EditStock from "./EditStock";

const Stock = () => {
  PageTitle("Stock | Inventory");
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

  const { data: stockInventoryData, refetch } = useFetchStockItemsQuery({
    page,
    limit,
    searchTerm,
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
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddStock}
          refetch={refetch}
          big={true}
        />
      )}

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

      <section className="pt-5 px-2 rounded-md w-full shadow-sm border bg-white hidden">
        <h3 className="text-[20px] font-[600]">Overall Inventory</h3>
        <div className="w-full mt-8 flex justify-between overflow-x-auto">
          <section className="flex flex-col gap-3 min-w-[200px]">
            <h2 className="text-blue-400 text-[17px]">Categories</h2>
            <strong className="text-[18px]">14</strong>
            <span className="block">Last 7 days</span>
            <br />
          </section>
          <section className="flex flex-col gap-3  min-w-[200px]">
            <h2 className="text-orange-400 text-[17px]">Total Products</h2>
            <div className="flex gap-20">
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">
                  {stockInventoryData?.data?.length}
                </strong>
                <span className="block">Last 7 days</span>
              </div>
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">{"GHS 299,999"}</strong>
                <span className="block">Revenue</span>
              </div>
            </div>
            <br />
          </section>
          <section className="flex flex-col gap-3 min-w-[200px]">
            <h2 className="text-purple-400 text-[17px]">Most Returned</h2>
            <div className="flex gap-20">
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">{"5"}</strong>
                <span className="block">Last 7 days</span>
              </div>
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">{"GHS 42,495"}</strong>
                <span className="block">Cost</span>
              </div>
            </div>
            <br />
          </section>
          <section className="flex flex-col gap-3 min-w-[200px]">
            <h2 className="text-red-400 text-[17px]">Low Stocks</h2>
            <div className="flex gap-20">
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">{"15"}</strong>
                <span className="block">ordered</span>
              </div>
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">{"4"}</strong>
                <span className="block">Not in stock</span>
              </div>
            </div>
            <br />
          </section>
        </div>
      </section>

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
              <span className="max-md:hidden">Add</span>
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
                  Parent CC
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
                  Item Code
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
                  Part Number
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
                  Item Description
                </th>
                <th className={`${styles.wide_tb_th} border`}>Category</th>
                <th className={`${styles.wide_tb_th} border`}>Specification</th>
                {/* <th className={`${styles.wide_tb_th} border`}>Unit</th> */}
                <th className={`${styles.wide_tb_th} border`}>
                  Unit of Measure
                </th>
                <th className={`${styles.wide_tb_th} border`}>Quantity</th>
                <th className={`${styles.wide_tb_th} border`}>Reorder Level</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Max Stock Level
                </th>
                <th className={`${styles.wide_tb_th} border`}>Location</th>

                <th className={`${styles.wide_tb_th} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Purchase Order
                </th>
                <th className={`${styles.wide_tb_th} border`}>Average Price</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Average Lead Time
                </th>
                <th className={`${styles.wide_tb_th} border`}>Availability</th>
                <th className={`${styles.wide_tb_th} border`}>Created At</th>
                <th className={`${styles.wide_tb_th} border`}>Updated At</th>
                <th className={`${styles.th} text-center`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stockInventoryData?.data?.map((item, index) => (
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
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 50,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.parent_cost_item}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 170,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.code}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    style={{
                      position: "sticky",
                      left: 290,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.pat_number}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.description}
                    style={{
                      position: "sticky",
                      left: 410,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.description}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.category}
                  >
                    {item.category}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.specifications}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.unit_of_measure}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {item?.in_stock}
                  </td>
                  <td className={`${styles.td} border `}>
                    {item?.reorder_level}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.maximum_stock_level}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.stock_location}
                  >
                    {item?.stock_location}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.supplier}
                  >
                    {item?.supplier}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.purchaseOrder}
                  >
                    {item?.purchaseOrder}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.average_price}
                  >
                    {item?.average_price}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.averageLeadTime}
                  >
                    {item?.averageLeadTime}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.availabiliy}
                  >
                    {item?.availability || "In Stock"}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {formatDate2(item?.createdAt)}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {formatDate2(item?.updatedAt)}
                  </td>
                  <td className={`${styles.td} border`}>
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
              stockInventoryData?.pagination &&
              stockInventoryData?.pagination?.total
            }
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default Stock;
