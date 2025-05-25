import { Select } from "antd";
const { Option } = Select;
import { AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { useFetchZeroStockItemsQuery } from "../../redux/features/inventory/stock";
import {
  exportData2,
  formatDate2,
  formatNumber,
  getSupplierNames,
} from "../../utils/helperFunction";
import { useProjectsListQuery } from "../../redux/features/finance/projects";
import StockItemDetails from "../stock/StockItemDetails";
import { MdDownload } from "react-icons/md";

const ZeroStock = () => {
  PageTitle("Zero Stock | Inventory");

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

  const { data: stockInventoryData, refetch } = useFetchZeroStockItemsQuery(
    {
      page,
      limit,
      searchTerm,
      sortField,
      sortOrder,
      project_id,
    },
    {
      refetchOnFocus: true,
      refetchOnReconnect: true,
      refetchOnMountOrArgChange: true,
    }
  );

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  return (
    <>
      {view && <StockItemDetails setOpen={setView} stock={stock} />}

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
          <button
            className="flex items-center justify-center bg-[#39afd1] text-white py-[5px] px-[14.4px] max-md:px-[10px] shadow-md rounded-md focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] transition-all duration-300"
            title="Export"
            onClick={() =>
              exportData2(
                `inventory/catalog/delivery/download-csv-report`,
                `ZERO STOCK ITEMS`,
                "csv"
              )
            }
          >
            <MdDownload size={18} />
            <span className="max-md:hidden flex">Export</span>
          </button>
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

export default ZeroStock;
