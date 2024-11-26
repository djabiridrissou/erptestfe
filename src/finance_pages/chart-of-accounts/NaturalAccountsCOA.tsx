import { useFormik } from "formik";
import { Select } from "antd";
const { Option } = Select;
import { useState } from "react";
import {
  useFetchNaturalAccountsQuery,
  useNaturalAccountClassQuery,
  useNaturalAccountSubItemsQuery,
} from "../../redux/features/accounts/chart_of_accounts";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import { styles } from "../../styles";
import { LiaPlusSquareSolid } from "react-icons/lia";
import CustomModal from "../../utils/CustomModal";

const NaturalAccountsCOA = ({ segment, segmentParams }: any) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [sortField, setSortField] = useState("naturalCode");
  const [sortOrder, setSorOrder] = useState("asc");
  const [searchTerm, setSearchTerm] = useState("");
  const [add, setAdd] = useState(false);

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, refetch } = useFetchNaturalAccountsQuery({
    page,
    limit,
    sortField,
    sortOrder,
    searchTerm,
  });

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddNaturalAccount}
          refetch={refetch}
        />
      )}

      <div className="bg-white p-4">
        <div className="flex justify-between mb-2">
          <div className="flex relative w-[25%] max-md:w-[55%]">
            <input
              type="text"
              name="search"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
              placeholder="Search..."
              className={`w-full text-[14px] px-[1rem] py-1.5 border border-gray-300 rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#39afd1] transition duration-200`}
            />
            <AiOutlineSearch
              size={18}
              className="absolute right-3 top-[50%] transform -translate-y-1/2 text-gray-500"
            />
          </div>
          <button
            className={`${styles.primary_button}`}
            onClick={() => {
              setAdd(true);
            }}
          >
            <LiaPlusSquareSolid size={18} />
            <span className="ml-2 max-md:hidden font-medium">New Code</span>
          </button>
        </div>
        <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead}`}>
              <tr className="">
                {/* <th className={`${styles.th}`}>No</th> */}
                <th className={`${styles.th}`}>Account Class</th>
                <th className={`${styles.th}`}>Sub Item</th>
                <th className={`${styles.th}`}>Sub Sub Item</th>
                <th className={`${styles.th}`}>Code</th>
              </tr>
            </thead>
            <tbody className={`text-[13px]`}>
              {data?.data?.map((level1, index1) =>
                level1?.accountSubItems?.map((level2, index2) =>
                  level2?.accountSubSubItems?.map((level3, index3) => (
                    <tr
                      key={`${index1}-${index2}-${index3}`}
                      className={`${
                        index3 % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100`}
                    >
                      {/* <td className={`${styles.td}`}>{index1 + 1}</td> */}
                      <td className={`${styles.td}`}>{level1.description}</td>
                      <td className={`${styles.td}`}>{level2.description}</td>
                      <td className={`${styles.td}`}>{level3.description}</td>
                      <td className={`${styles.td}`}>{level3.naturalCode}</td>
                    </tr>
                  ))
                )
              )}
            </tbody>
          </table>
        </div>
        <div className="flex  mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={data?.data && data.data?.totalCount}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

const AddNaturalAccount = () => {
  const { data: accountClassData } = useNaturalAccountClassQuery({limit:10});
  const { data: accountSubItemsData } = useNaturalAccountSubItemsQuery({});

  console.log("class", accountClassData);
  console.log("sub items", accountSubItemsData);

  const formik = useFormik({
    initialValues: { id: "" },
    onSubmit: async ({ id }) => {
      //await assignData({ id, items: codes });
    },
  });

  const { values, setValues, handleSubmit } = formik;

  return (
    <>
      <div className="fade-in">
        <div className="flex items-center justify-center fade-in">
          <img src="/images/jodi-logo.png" alt="" />
        </div>
        <h1 className="text-center text-lg text-[#000] font-medium my-3">
          Add a Natural Account Code
        </h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="id" className={`${styles.label}`}>
              Select Estimate Item
            </label>
            <Select
              id="id"
              showSearch
              value={values.id}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  id: value,
                }));
              }}
              className="w-full"
              placeholder="Select Item"
              optionFilterProp="children" // Enables filtering based on option text
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {accountClassData?.data &&
                accountClassData?.data.map((item: any, i: number) => (
                  <Option
                    key={i}
                    value={item?._id}
                    label={`${item.description}`}
                  >
                    {item.description}
                  </Option>
                ))}
            </Select>
          </div>

          <div>
            <label htmlFor="id" className={`${styles.label}`}>
              Select Estimate Item
            </label>
            <Select
              id="id"
              showSearch
              value={values.id}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  id: value,
                }));
              }}
              className="w-full"
              placeholder="Select Item"
              optionFilterProp="children" // Enables filtering based on option text
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {accountSubItemsData?.data &&
                accountSubItemsData?.data.map((item: any, i: number) => (
                  <Option
                    key={i}
                    value={item?._id}
                    label={`${item.description}`}
                  >
                    {item.description}
                  </Option>
                ))}
            </Select>
          </div>

          <div className="w-full text-center mt-5 flex justify-center item-center text-[14px] ">
            <button
              type="submit"
              className={`${styles.small_btn} disabled:!bg-gray-200 disabled:pointer-events-none`}
              // disabled={isLoading || codes?.length < 1 || !values?.id}
            >
              {/* {isLoading ? "Please wait" : "Submit"} */}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default NaturalAccountsCOA;
