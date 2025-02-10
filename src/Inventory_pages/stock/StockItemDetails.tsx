import { formatNumber } from "../../utils/helperFunction";
import { useFetchStockBatchDataQuery } from "../../redux/features/inventory/stock";
import { useState } from "react";
import { Pagination } from "antd";
import { styles } from "../../styles";
import { AiOutlineSearch } from "react-icons/ai";
import { parseDate } from "../../utils/generalData";

const StockItemDetails = ({ stock, setOpen, refetch }: any) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(1000);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setField] = useState("createdAt");
  const [sortOrder, setSorOder] = useState("asc");

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data: batchDetails } = useFetchStockBatchDataQuery({
    product_id: stock._id,
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    project_id: "",
  });

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      // setOrder()
      setOpen(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[50%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-extrabold my-3 uppercase">
            Stock Batch Details
          </h1>

          <div className="text-black">
            <h1 className="font-bold">Batch Details</h1>
            <div className="bg-white p-4">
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
                <div className="relative w-[25%] max-md:w-[55%] hidden">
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
              </div>
              <div className="max-h-[70vh] overflow-y-auto bg-white rounded-sm shadow-sm">
                <table className={`${styles.table} border-collapse`}>
                  <thead
                    className={`${styles.thead} text-xs bg-gray-900 text-white`}
                  >
                    <tr>
                      <th className={styles.th}>No</th>
                      <th className={`${styles.th} border`}>Date</th>
                      <th className={`${styles.wide_tb_th} border`}>
                        Supplier
                      </th>
                      <th className={`${styles.th} border text-right`}>
                        Qty Rec.
                      </th>
                      <th className={`${styles.th} border text-right`}>
                        Qty Rem.
                      </th>
                      <th className={`${styles.th} border text-right`}>
                        U.P. ($)
                      </th>
                      <th className={`${styles.th} border text-right`}>GRN</th>
                      <th className={`${styles.wide_tb_th} border`}>Project</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs">
                    {batchDetails && batchDetails?.data?.length > 0 ? (
                      batchDetails?.data?.map((batch, index) => (
                        <tr
                          key={index}
                          className={`${
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          } hover:bg-gray-100 hover:cursor-pointer `}
                        >
                          <td className={`${styles.td} border`}>
                            {(page - 1) * limit + index + 1}
                          </td>
                          <td
                            className={`${styles.td} border truncate-25`}
                            title={parseDate(batch?.createdAt)}
                          >
                            {parseDate(batch?.createdAt)}
                          </td>
                          <td
                            className={`${styles.td} border truncate-25`}
                            title={batch?.supplier_id?.name}
                          >
                            {batch?.supplier_id?.name}
                          </td>
                          <td
                            className={`${styles.td} border truncate-25 text-right`}
                            title={batch.quantity}
                          >
                            {batch?.quantity}
                          </td>
                          <td
                            className={`${styles.td} border truncate-25 text-right`}
                            title={batch.remaining_quantity}
                          >
                            {batch?.remaining_quantity}
                          </td>
                          <td
                            className={`${styles.td} border truncate-25 text-right`}
                            title={batch.unit_price}
                          >
                            {formatNumber(batch?.unit_price)}
                          </td>
                          <td
                            className={`${styles.td} border truncate-25`}
                            title={batch?.pr_id?.gr_no}
                          >
                            {batch?.pr_id?.gr_no ?? "-"}
                          </td>
                          <td
                            className={`${styles.td} border truncate-25`}
                            title={batch?.project_id?.description}
                          >
                            {batch?.project_id?.project_code == "JPROJ-001"
                              ? "Global Inventory"
                              : batch?.project_id?.description}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          className="text-center py-4 text-red-500 font-bold"
                          colSpan={9}
                        >
                          No data
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex  mt-4 justify-end">
                <Pagination
                  current={page}
                  pageSize={limit}
                  total={
                    batchDetails?.pagination && batchDetails?.pagination?.total
                  }
                  onChange={handleChangePage}
                  showSizeChanger={false}
                />
              </div>
            </div>

            <br />

            {stock?.items &&
              stock?.items?.map((item, i) => (
                <section
                  className="grid grid-cols-2 gap-8 p-6 bg-white border rounded-md shadow-sm"
                  key={i}
                >
                  {/* Left Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Item Name:
                      </span>{" "}
                      <span className="">{item?.product_id?.description}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Category:
                      </span>{" "}
                      <span className="">{item?.product_id?.category}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Item Code:
                      </span>{" "}
                      <span className="">{item?.product_id?.code}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Part Number:
                      </span>{" "}
                      <span className="">{item?.product_id?.pat_number}</span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Unit of Measure:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.unit_of_measure}
                      </span>
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Specifications:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.specifications}
                      </span>
                    </p>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Quantity Ordered:
                      </span>{" "}
                      <span className="">{item?.quantity}</span>{" "}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Average Unit Price:
                      </span>{" "}
                      <span className="">
                        ${formatNumber(item?.product_id?.average_price)}
                      </span>{" "}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Quantity In Stock:
                      </span>{" "}
                      <span className="">{item?.product_id?.in_stock}</span>{" "}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Reorder Level:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.reorder_level}
                      </span>{" "}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Maximum Stock Level:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.maximum_stock_level}
                      </span>{" "}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-black">
                        Stock Location:
                      </span>{" "}
                      <span className="">
                        {item?.product_id?.stock_location}
                      </span>{" "}
                    </p>
                    <hr />
                    <span className="block">
                      <span className="font-extrabold">Estimated Cost: </span>{" "}
                      <span className="">
                        ${formatNumber(item?.projected_total)}
                      </span>
                    </span>
                  </div>
                </section>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockItemDetails;
