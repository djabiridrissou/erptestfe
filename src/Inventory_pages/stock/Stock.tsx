import { FaEdit, FaFile } from "react-icons/fa";
import { Select } from "antd";
const { Option } = Select;
import CustomModal from "../../utils/CustomModal";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useEffect, useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import {
  useDeleteStockItemMutation,
  useFetchStockItemsQuery,
} from "../../redux/features/inventory/stock";
import {
  exportData2,
  formatDate2,
  formatNumber,
  getSupplierNames,
} from "../../utils/helperFunction";
import Swal from "sweetalert2";
import EditModal from "../../utils/EditModal";
import StockItemDetails from "./StockItemDetails";
import { useProjectsListQuery } from "../../redux/features/finance/projects";
import AddStock from "./AddStock";
import LoadStock from "./LoadStock";
import EditStock from "./EditStock";
import ReassignStock from "./ReassignStock";
import { MdDownload } from "react-icons/md";

const Stock = () => {
  PageTitle("Stock | Inventory");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [load, setLoad] = useState(false);
  const [reassign, setReassign] = useState(false);
  const [stock, setStock] = useState(false);

  const [view, setView] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("code");
  const [sortOrder, setSortOrder] = useState("asc");
  const [project_id, setProjectId] = useState("");

  const { data: projectsData } = useProjectsListQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "createdAt",
    sortOrder: "desc",
  });

  const handleViewDetails = async (order) => {
    setView(true);
    setStock(order);
  };

  const handleEditPopUp = (bank: any) => {
    setStock(bank);
    setEdit(true);
  };

  const { data: stockInventoryData, refetch } = useFetchStockItemsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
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
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddStock}
          refetch={refetch}
          big={true}
        />
      )}

      {load && (
        <CustomModal
          open={add}
          setOpen={setLoad}
          Component={LoadStock}
          refetch={refetch}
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

      {view && <StockItemDetails setOpen={setView} stock={stock} />}
      {reassign && <ReassignStock setOpen={setReassign} refetch={refetch} />}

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

          <div className="flex items-center gap-2">
            <label className="">Project</label>
            <Select
              id="work_front"
              showSearch
              value={project_id}
              onChange={(value) => setProjectId(value)}
              className="w-full"
              placeholder="Select the project or work front"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - - - - - - - - - - - - -
              </Option>
              {projectsData?.data &&
                projectsData?.data.map((item: any, i: number) => (
                  <Option
                    key={i}
                    value={item?._id}
                    label={`${item.description} - ${item.code} `}
                  >
                    {item.project_code == "JPROJ-001"
                      ? "Global Inventory"
                      : `${item.description} - ${item.project_code}`}
                  </Option>
                ))}
            </Select>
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
            <button
              className={`${styles.primary_button}`}
              onClick={() => setLoad(true)}
            >
              <FaFile size={15} />
              <span className="ml-2 max-md:hidden font-medium">Load</span>
            </button>
            <button
              className={`${styles.primary_button}`}
              onClick={() => setReassign(true)}
            >
              <FaFile size={15} />
              <span className="ml-2 max-md:hidden font-medium">
                Reassign Stock
              </span>
            </button>
            <button
              className="flex items-center justify-center bg-[#39afd1] text-white py-[5px] px-[14.4px] max-md:px-[10px] shadow-md rounded-md focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] transition-all duration-300"
              title="Export"
              onClick={() =>
                exportData2(
                  `inventory/product/export`,
                  `JODI_DRILLING_INVENTORY`,
                  "csv"
                )
              }
            >
              <MdDownload size={18} />
              <span className="max-md:hidden flex">Export</span>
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
                <th
                  className={`${styles.wide_tb_th} border bg-amber-100`}
                  hidden={!project_id}
                >
                  Project Stock
                </th>
                <th className={`${styles.wide_tb_th} border`}>Quantity</th>
                <th className={`${styles.wide_tb_th} border`}>Category</th>
                <th className={`${styles.wide_tb_th} border`}>Specification</th>
                {/* <th className={`${styles.wide_tb_th} border`}>Unit</th> */}
                <th className={`${styles.wide_tb_th} border`}>
                  Unit of Measure
                </th>

                <th className={`${styles.wide_tb_th} border`}>Reorder Level</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Max Stock Level
                </th>
                <th className={`${styles.wide_tb_th} border`}>Location</th>
                <th className={`${styles.wide_tb_th} border`}>Supplier</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Average Price($)
                </th>
                {/* <th className={`${styles.wide_tb_th} border`}>Availability</th> */}
                <th className={`${styles.wide_tb_th} border`}>Created At</th>
                <th className={`${styles.wide_tb_th} border`}>Updated At</th>
                <th className={`${styles.th} text-center`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stockInventoryData?.data?.map((item, index) => (
                <tr
                  // onClick={() => handleViewDetails(item)}
                  key={index}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 hover:cursor-pointer `}
                  title="Click to view batch details"
                >
                  <td
                    onClick={() => handleViewDetails(item)}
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
                    onClick={() => handleViewDetails(item)}
                    className={`${styles.td} border truncate-25`}
                    title={item?.parent_cost_item?.description}
                    style={{
                      position: "sticky",
                      left: 50,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {`${item?.parent_cost_item?.code} - ${item?.parent_cost_item?.description}`}
                  </td>
                  <td
                    onClick={() => handleViewDetails(item)}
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
                    onClick={() => handleViewDetails(item)}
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
                    onClick={() => handleViewDetails(item)}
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
                    className={`${styles.td} border truncate-25 bg-amber-100`}
                    onClick={() => handleViewDetails(item)}
                    hidden={!project_id}
                  >
                    {item?.project_stock}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    onClick={() => handleViewDetails(item)}
                  >
                    {item?.in_stock}
                  </td>
                  <td
                    onClick={() => handleViewDetails(item)}
                    className={`${styles.td} border truncate-25`}
                    title={item?.category?.name}
                  >
                    {item?.category?.name}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    onClick={() => handleViewDetails(item)}
                  >
                    {item?.specifications}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    onClick={() => handleViewDetails(item)}
                  >
                    {item?.unit_of_measure}
                  </td>

                  <td
                    className={`${styles.td} border `}
                    onClick={() => handleViewDetails(item)}
                  >
                    {item?.reorder_level}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    onClick={() => handleViewDetails(item)}
                  >
                    {item?.maximum_stock_level}
                  </td>
                  <td
                    onClick={() => handleViewDetails(item)}
                    className={`${styles.td} border truncate-25`}
                    title={item.stock_location}
                  >
                    {item?.stock_location}
                  </td>
                  <td
                    onClick={() => handleViewDetails(item)}
                    className={`${styles.td} border truncate-25`}
                    title={getSupplierNames(item.suppliers)}
                  >
                    {getSupplierNames(item.suppliers)}
                  </td>

                  <td
                    onClick={() => handleViewDetails(item)}
                    className={`${styles.td} border truncate-25`}
                    title={item.average_price}
                  >
                    {formatNumber(item?.average_price)}
                  </td>
                  {/* <td
                    onClick={() => handleViewDetails(item)}
                    className={`${styles.td} border truncate-25`}
                    title={item?.availabiliy}
                  >
                    {item?.availability || "In Stock"}
                  </td> */}
                  <td
                    className={`${styles.td} border truncate-25`}
                    onClick={() => handleViewDetails(item)}
                  >
                    {formatDate2(item?.createdAt)}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    onClick={() => handleViewDetails(item)}
                  >
                    {formatDate2(item?.updatedAt)}
                  </td>
                  <td className={`${styles.td} border`}>
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[3px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                        title="Edit"
                        onClick={() => handleEditPopUp(item)}
                      >
                        <FaEdit size={14} className="" />
                      </span>
                      <button
                        className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[3px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer disabled:bg-red-100 disabled:border-none disabled:pointer-events-auto disabled:text-red-200"
                        title="Delete"
                        onClick={() => handleDeleteButtonClick(item)}
                        disabled
                      >
                        <AiFillDelete size={14} />
                      </button>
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
