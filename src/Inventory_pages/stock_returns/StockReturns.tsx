import { FaEdit } from "react-icons/fa";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { formatDate4 } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import EditModal from "../../utils/EditModal";
import EditStock from "../stock/EditStock";
import ReturnItem from "./ReturnItem";
import { useFetchDistributionLogQuery } from "../../redux/features/finance/issuance";
import { useFetchReturnedLogQuery } from "../../redux/features/inventory/return";

const StockReturns = () => {
  PageTitle("Stock Returns | Inventory");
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

  const { data: returnedLogData, refetch } = useFetchReturnedLogQuery({
    page,
    limit,
    searchTerm,
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  return (
    <>
      {add && <ReturnItem setOpen={setAdd} refetch={refetch} />}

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
        Returned Stock Records{" "}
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
              <span className="max-md:hidden">Return New Item</span>
            </button>
          </div>
        </div>
        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={styles.th}>No</th>
                <th className={`${styles.wide_tb_th} border`}>RETURN NO</th>
                <th className={`${styles.wide_tb_th} border`}>ISSUNACE NO</th>
                <th className={`${styles.wide_tb_th} border`}>Qty Returned</th>
                <th className={`${styles.wide_tb_th} border`}>Action By</th>
                <th className={`${styles.wide_tb_th} border`}>Returned By</th>
                <th className={`${styles.wide_tb_th} border`}>Reason</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Item Name
                </th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {returnedLogData?.data?.map((item, index) => (
                <tr
                  key={index}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 hover:cursor-pointer `}
                >
                  <td className={`${styles.td} border`}>{index + 1}</td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.issureturn_no}
                  >
                    {item?.issureturn_no}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.issuance_no}
                  >
                    {item?.issuance_no}
                  </td>
                  <td
                    className={`${styles.td} border`}
                    title={item?.product_id?.code}
                  >
                    {item?.quantity_returned}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.product_id?.description}
                  >
                    {item?.received_by &&
                      item?.received_by?.firstname +
                        " " +
                        item?.received_by?.lastname}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {item?.returned_by &&
                      item?.returned_by?.firstname +
                        " " +
                        item?.returned_by?.lastname}{" "}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.reason}
                  >
                    {item?.reason}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.reason}
                  >
                    {item?.product_id?.description}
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
            total={1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default StockReturns;
