import { useFormik } from "formik";
import { Select } from "antd";
const { Option } = Select;
import { useEffect, useState } from "react";
import {
  useCreateAccountSubSubItemMutation,
  useFetchNaturalAccountsQuery,
  useNaturalAccountClassQuery,
  useNaturalAccountSubItemsQuery,
} from "../../redux/features/accounts/chart_of_accounts";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import { styles } from "../../styles";
import { LiaPlusSquareSolid } from "react-icons/lia";
import CustomModal from "../../utils/CustomModal";
import Swal from "sweetalert2";

const NaturalAccountsCOA = ({ segment, segmentParams }: any) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [sortField, setSortField] = useState("naturalCode");
  const [sortOrder, setSorOrder] = useState("asc");
  const [searchTerm, setSearchTerm] = useState("");
  const [add, setAdd] = useState(false);

  const [accountClassId, setAccountClassId] = useState("");
  const [accountSubItemId, setAccountSubItemId] = useState("");

  const { data: accountClassData } = useNaturalAccountClassQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
  });
  const { data: accountSubItemsData } = useNaturalAccountSubItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    accountClass: accountClassId
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, refetch } = useFetchNaturalAccountsQuery({
    page,
    limit,
    sortField,
    sortOrder,
    searchTerm,
    accountClassId,
    accountSubItemId,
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
          <section className="flex gap-5">
            <div className="flex">
              <span className="text-gray-500 font-bold text-[11px] mr-2">
                Account Class:
              </span>
              <Select
                id="accountClassId"
                style={{ width: "100%" }}
                placeholder="Choose..."
                showSearch
                value={accountClassId}
                onChange={(selectedValue) => {
                  setAccountClassId(selectedValue);
                }}
                optionFilterProp="children"
                filterOption={(input: any, option: any) =>
                  option?.children?.toLowerCase()?.includes(input.toLowerCase())
                }
              >
                <Option value="">All</Option>
                {accountClassData?.data &&
                  accountClassData?.data.map((item: any, i: number) => (
                    <Option
                      key={i}
                      value={item?.id}
                      label={`${item.description}`}
                    >
                      {item.description}
                    </Option>
                  ))}
              </Select>
            </div>
            <div className="flex gap-">
              <span className="text-gray-500 font-bold text-[11px] mr-2">
                Account Sub Item:
              </span>
              <Select
                id="accountSubItemId"
                style={{ width: "100%" }}
                placeholder="Choose..."
                showSearch
                value={accountSubItemId}
                onChange={(selectedValue) => {
                  setAccountSubItemId(selectedValue);
                }}
                optionFilterProp="children"
                filterOption={(input: any, option: any) =>
                  option?.children?.toLowerCase()?.includes(input.toLowerCase())
                }
              >
                <Option value="">All</Option>
                {accountSubItemsData?.data &&
                  accountSubItemsData?.data.map((item: any, i: number) => (
                    <Option
                      key={i}
                      value={item?.id}
                      label={`${item.description}`}
                    >
                      {item.description}
                    </Option>
                  ))}
              </Select>
            </div>
          </section>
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
            className={`${styles.primary_button}`}
            onClick={() => {
              setAdd(true);
            }}
          >
            <LiaPlusSquareSolid size={18} />
            <span className="ml-2 max-md:hidden font-medium">New Code</span>
          </button>
        </div>
        <div className="table-wrapper max-h-[58vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr className="">
                {/* <th className={`${styles.th}`}>No</th> */}
                <th className={`${styles.th} border`}>Account Class</th>
                <th className={`${styles.th} border`}>Sub Item</th>
                <th className={`${styles.th} border`}>Sub Sub Item</th>
                <th className={`${styles.th} border`}>Code</th>
              </tr>
            </thead>
            <tbody className={`text-xs`}>
              {data?.data?.map((item, index) => (
                <tr
                  key={index}
                  className={`${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100 hover:cursor-pointer `}
                >
                  {/* <td className={`${styles.td}`}>{index1 + 1}</td> */}
                  <td className={`${styles.td} border`}>
                    {item?.accountClass?.description}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.accountSubItem?.description}
                  </td>
                  <td className={`${styles.td} border`}>{item.description}</td>
                  <td className={`${styles.td} border`}>{item.naturalCode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={data?.pagination && data?.pagination?.total}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

const AddNaturalAccount = ({ setOpen, refetch }: any) => {
  const { data: accountClassData } = useNaturalAccountClassQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
  });
  // const { data: accountSubItemsData } = useNaturalAccountSubItemsQuery({
  //   page: 1,
  //   limit: -1,
  //   searchTerm: "",
  // });

  const [accountSubSubItemStore, { data, isSuccess, isLoading, error }] =
    useCreateAccountSubSubItemMutation();

  const formik = useFormik({
    initialValues: {
      accountClassId: "",
      accountSubItemId: "",
      description: "",
    },
    onSubmit: async ({ accountClassId, accountSubItemId, description }) => {
      await accountSubSubItemStore({
        accountClassId,
        accountSubItemId,
        description,
      });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
          setOpen(false);
        }
      });
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { errors, touched, values, setValues, handleChange, handleSubmit } =
    formik;


    const { data: accountSubItemsData } = useNaturalAccountSubItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    accountClass: values.accountClassId
  });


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
            <label htmlFor="accountClassId" className={`${styles.label}`}>
              Select Account Class
            </label>
            <Select
              id="accountClassId"
              showSearch
              value={values.accountClassId}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  accountClassId: value,
                }));
              }}
              className="w-full"
              placeholder="Select Account Class E.g Asset"
              optionFilterProp="children" // Enables filtering based on option text
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {accountClassData?.data &&
                accountClassData?.data.map((item: any, i: number) => (
                  <Option
                    key={i}
                    value={item?.id}
                    label={`${item.description}`}
                  >
                    {item.description}
                  </Option>
                ))}
            </Select>
          </div>

          <div>
            <label htmlFor="accountSubItemId" className={`${styles.label}`}>
              Select Account Sub Item
            </label>
            <Select
              id="accountSubItemId"
              showSearch
              value={values.accountSubItemId}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  accountSubItemId: value,
                }));
              }}
              className="w-full"
              placeholder="Select Account Sub Item E.g Bank and Cash	"
              optionFilterProp="children" // Enables filtering based on option text
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {accountSubItemsData?.data &&
                accountSubItemsData?.data.map((item: any, i: number) => (
                  <Option
                    key={i}
                    value={item?.id}
                    label={`${item.description}`}
                  >
                    {item.description}
                  </Option>
                ))}
            </Select>
          </div>

          <div className="w-full mb-3">
            <label htmlFor="description" className={`${styles.label}`}>
              Account Sub Sub Item Description
            </label>
            <input
              type="text"
              name="description"
              value={values.description}
              onChange={handleChange}
              id="email"
              placeholder="Enter sub sub item's description"
              className={`${
                errors.description &&
                touched.description &&
                "border-red-500 fade-in"
              } ${styles.input}`}
            />
            {errors.description && touched.description && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.description}
              </span>
            )}
          </div>

          <div className="w-full text-center mt-5 flex justify-center item-center text-[14px] ">
            <button
              type="submit"
              className={`${styles.small_btn} disabled:!bg-gray-200 disabled:pointer-events-none`}
              disabled={
                isLoading ||
                !values.description ||
                !values?.accountClassId ||
                !values.accountSubItemId
              }
            >
              {isLoading ? "Please wait" : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default NaturalAccountsCOA;
