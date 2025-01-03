import { useFormik } from "formik";
import * as Yup from "yup";
import { Select } from "antd";
const { Option } = Select;
import { useEffect, useState } from "react";
import {
  useCreateCostCodeMutation,
  useFetchNaturalAccountsQuery,
  useNaturalAccountClassQuery,
  useNaturalAccountSubItemsQuery,
  useLoadCostCodesDataMutation,
  useFetchCostCodesQuery,
} from "../../redux/features/accounts/chart_of_accounts";
import { Pagination } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import { styles } from "../../styles";
import { LiaPlusSquareSolid } from "react-icons/lia";
import CustomModal from "../../utils/CustomModal";
import Swal from "sweetalert2";
import { FaFile } from "react-icons/fa";

const CostCodes = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [sortField, setSortField] = useState("naturalCode");
  const [sortOrder, setSorOrder] = useState("asc");
  const [searchTerm, setSearchTerm] = useState("");
  const [add, setAdd] = useState(false);
  const [upload, setUpload] = useState(false);

  const [accountSubSubItemId, setAccountSubSubItemId] = useState("");

  const { data: natualAccounts } = useFetchNaturalAccountsQuery({
    page: 1,
    limit: -1,
    sortField: "naturalCode",
    sortOrder: "asc",
    searchTerm: "",
    accountClassId: "",
    accountSubItemId: "",
  });

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data, refetch } = useFetchCostCodesQuery({
    page,
    limit,
    sortField,
    sortOrder,
    searchTerm,
    coa_id: accountSubSubItemId,
  });

  return (
    <>
      {upload && (
        <CustomModal
          open={upload}
          setOpen={setUpload}
          Component={UploadCostCodes}
          refetch={refetch}
        />
      )}

      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddCostCode}
          refetch={refetch}
        />
      )}

      <div className="bg-white p-4">
        <div className="flex justify-between mb-2">
          <section className="flex gap-5">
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

            <div className="flex items-center">
              <span className="text-gray-500 font-bold text-[11px] mr-2">
                Natural Code:
              </span>
              <Select
                id="accountSubSubItemId"
                style={{ width: "100%" }}
                placeholder="Choose..."
                showSearch
                value={accountSubSubItemId}
                onChange={(selectedValue) => {
                  setAccountSubSubItemId(selectedValue);
                }}
                optionFilterProp="children"
                filterOption={(input: any, option: any) =>
                  option?.children?.toLowerCase()?.includes(input.toLowerCase())
                }
              >
                <Option value="">-----All-----</Option>
                {natualAccounts?.data &&
                  natualAccounts?.data.map((item: any, i: number) => (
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
          <div className="flex items-center gap-2">
            <button
              className={`${styles.primary_button}`}
              onClick={() => {
                setAdd(true);
              }}
            >
              <LiaPlusSquareSolid size={18} />
              <span className="ml-2 max-md:hidden font-medium">New CC</span>
            </button>

            <button
              className={`${styles.primary_button}`}
              onClick={() => setUpload(true)}
            >
              <FaFile size={15} />
              <span className="ml-2 max-md:hidden font-medium">Load</span>
            </button>
          </div>
        </div>
        <div className="table-wrapper max-h-[58vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr className="">
                <th className={`${styles.th}`}>No</th>
                <th className={`${styles.th} border`}>
                  Natural Account Description
                </th>
                <th className={`${styles.th} border`}>Natural Account Code</th>
                <th className={`${styles.th} border`}>Description</th>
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
                  <td className={`${styles.td} border`}>
                    {(page - 1) * limit + index + 1}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.coa_id?.description}
                  </td>
                  <td className={`${styles.td} border`}>
                    {item?.coa_id?.naturalCode}
                  </td>
                  <td className={`${styles.td} border`}>{item.description}</td>
                  <td className={`${styles.td} border`}>{item.code}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={data?.pagination && data?.pagination?.totalRecords}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

const AddCostCode = ({ setOpen, refetch }: any) => {
  const { data: accountClassData } = useNaturalAccountClassQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
  });

  const [costCodeStore, { data, isSuccess, isLoading, error }] =
    useCreateCostCodeMutation();

  const formik = useFormik({
    initialValues: {
      accountClassId: "",
      accountSubItemId: "",
      naturalAccountId: "",
      description: "",
      code: "",
    },
    onSubmit: async ({ code, description, naturalAccountId }) => {
      await costCodeStore({
        coa_id: naturalAccountId,
        description,
        code,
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
    accountClass: values.accountClassId,
  });

  const { data: natualAccounts } = useFetchNaturalAccountsQuery({
    page: 1,
    limit: -1,
    sortField: "naturalCode",
    sortOrder: "asc",
    searchTerm: "",
    accountClassId: values.accountClassId,
    accountSubItemId: values.accountSubItemId,
  });

  return (
    <>
      <div className="fade-in">
        <div className="flex items-center justify-center fade-in">
          <img src="/images/jodi-logo.png" alt="" />
        </div>
        <h1 className="text-center text-lg text-[#000] font-bold my-3">
          Add a Cost Code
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

          <div>
            <label htmlFor="accountSubItemId" className={`${styles.label}`}>
              Select Natural Account <span className="text-[red]">*</span>
            </label>
            <Select
              id="naturalAccountId"
              showSearch
              value={values.naturalAccountId}
              onChange={(value) => {
                setValues((prev) => ({
                  ...prev,
                  naturalAccountId: value,
                }));
              }}
              className="w-full"
              placeholder="Select Natural Account  E.g Inventory"
              optionFilterProp="children"
            >
              <Option value="" label="choose">
                - - - -
              </Option>
              {natualAccounts?.data &&
                natualAccounts?.data.map((item: any, i: number) => (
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
              Cost Code Description <span className="text-[red]">*</span>
            </label>
            <input
              type="text"
              name="description"
              value={values.description}
              onChange={handleChange}
              id="description"
              placeholder="Enter cost code description"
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

          <div className="w-full mb-3">
            <label htmlFor="description" className={`${styles.label}`}>
              Cost Code <span className="text-[red]">*</span>
            </label>
            <input
              type="text"
              name="code"
              value={values.code}
              onChange={handleChange}
              id="code"
              placeholder="Examples. 73, 73a, 10, 10b"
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
                !values?.code ||
                !values.naturalAccountId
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

const schema = Yup.object().shape({
  doc: Yup.mixed()
    .required("Please select a file")
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .xlsx or .csv file",
      (value: any) => {
        if (!value) return true;
        return (
          value &&
          (value.type ===
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
            value.type === "text/csv")
        );
      }
    ),
});

const UploadCostCodes = ({ setOpen, refetch }: any) => {
  const [loadData, { data, isSuccess, isLoading, error }] =
    useLoadCostCodesDataMutation();

  const formik = useFormik({
    initialValues: { doc: null },
    validationSchema: schema,
    onSubmit: async () => {
      await loadData(values);
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Cost Codes Import Completed";

      const { successCount, totalCount, errorList } = data?.data;

      console.log("data", data)

      // Construct message for error records
      const errorMessage = errorList
        ?.map(
          (item) =>
            `Row:Cost Code=${item.row.CODE}, Description=${item.row.DESCRIPTION}<br>
             Reason: ${item.error}`
        )
        .join("<br><hr>");

      const outcome = `
        Total Rows: ${totalCount}<br><br>
        Successfully Loaded: ${successCount}<br><br>
        <strong>Failed Records: </strong>${errorList.length}<br>
        ${errorMessage || "None"}
      `;

      Swal.fire({
        title: message,
        icon: "success",
        html: outcome,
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

  const { errors, touched, setFieldValue, values, handleSubmit } = formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="doc" className={`${styles.label}`}>
            Select XLSX or CSV
          </label>
          <input
            type="file"
            id="doc"
            onChange={(event: any) => {
              setFieldValue("doc", event.currentTarget.files[0]);
            }}
            accept=".xlsx, .csv, .xls"
            className={`w-full text-[14px] bg-transparent border rounded  text-[#6c757d] px-2 py-[6px] outline-none mt-[4px]`}
          />
          {errors.doc && touched.doc && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.doc as string}
            </span>
          )}
        </div>
        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn} `}
            disabled={isLoading}
          >
            {isLoading ? "Importing" : "Import"}
          </button>
        </div>
        <br />
      </form>
    </div>
  );
};

export default CostCodes;
