import { Pagination, Select } from "antd";
const { Option } = Select;
import { AiOutlineSearch } from "react-icons/ai";
import { FaEdit } from "react-icons/fa";
import { styles } from "../../styles";
import { formatDate4 } from "../../utils/helperFunction";
import { useState } from "react";
import EditModal from "../../utils/EditModal";
import AddWithholding from "./AddWithholding";
import EditWithholding from "./EditWithholding";
import CustomModal from "../../utils/CustomModal";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { useFetchWithholdingsQuery } from "../../redux/features/finance/witholdings";

const Witholdings = () => {
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setField] = useState("createdAt");
  const [sortOrder, setSorOder] = useState("desc");
  const [rate, setRate] = useState("");
  const [flag, setFlag] = useState("");

  console.log("flag",flag)

  const handleEditPopUp = (rate: any) => {
    console.log("rate", rate);
    setRate(rate);
    setEdit(true);
  };

  const { data: WitholdingsData, refetch } = useFetchWithholdingsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
    flag,
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddWithholding}
          refetch={refetch}
        />
      )}
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={EditWithholding}
          itemData={rate}
          refetch={refetch}
        />
      )}

      <h1 className="text-xl font-semibold px-4 py-2 text-black">
        Withholdings (GRA and Internal) Configuration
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
          <div className="flex items-center gap-2">
            <label className="">Project</label>
            <Select
              id="flag"
              showSearch
              value={flag}
              onChange={(value) => setFlag(value)}
              className="w-full"
              placeholder="Select the project or work front"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - - - - - - - - - - - - -
              </Option>
              <Option value="GRA" label="GRA">
                Ghana Revenue Authority (GRA)
              </Option>
              <Option value="Internal" label="Internal">
                Internal
              </Option>
              <Option value="Extra" label="Charges">
               Charges/Additional Cost
              </Option>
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
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={styles.th}>No</th>
                <th className={`${styles.wide_tb_th} border`}>Name </th>
                <th className={`${styles.wide_tb_th} border`}>Type</th>
                <th className={`${styles.wide_tb_th} border`}>Rate(%)</th>
                <th className={`${styles.wide_tb_th} border`}>Cost Code</th>
                <th className={`${styles.wide_tb_th} border`}>Last Updated</th>
                <th className={`${styles.th} text-center`}>Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {WitholdingsData?.data?.map((item, index) => (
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
                    title={item?.name}
                  >
                    {item?.name}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item?.flag}
                  >
                    {item?.flag}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.rate}
                  >
                    {item?.rate}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.cc_id?.description}
                  >
                    {`${item?.cc_id?.code ?? ""}. ${item?.cc_id?.description}`}
                  </td>

                  <td className={`${styles.td} border truncate-25`}>
                    {formatDate4(item?.updatedAt)}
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
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={
              WitholdingsData?.pagination && WitholdingsData?.pagination?.total
            }
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default Witholdings;
