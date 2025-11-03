import { useFormik } from "formik";
import { useEffect, useState } from "react";
import { Select } from "antd";
const { Option } = Select;
import { styles } from "../../styles";
import {
  useAssignItemsToEstimateScheduleMutation,
  useEstimateScheduleListQuery,
} from "../../redux/features/finance/pricing_estimate_schedule";
import { LiaPlusSquareSolid } from "react-icons/lia";
import CustomModal from "../../utils/CustomModal";
import { useNaturalAccountSubSubItemsQuery } from "../../redux/features/accounts/chart_of_accounts";
import Swal from "sweetalert2";

const EstimateScheduleAssignment = () => {
  const [page, setPage] = useState(1);
  const [add, setAdd] = useState(false);

  const { data: estimateSchedules, refetch } = useEstimateScheduleListQuery({
    page,
    limit: -1,
    sortField: "description",
    sortOrder: "asc",
  });

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AssignCodesToEstimateScheduleAssign}
          refetch={refetch}
          data={estimateSchedules}
        />
      )}
      <div className="bg-white p-4">
        <div className="flex justify-end mb-2">
          <button
            className={`${styles.primary_button}`}
            onClick={() => {
              setAdd(true);
            }}
          >
            <LiaPlusSquareSolid size={18} />
            <span className="ml-2 max-md:hidden font-medium">Assign Codes</span>
          </button>
        </div>
        <div className="table-wrapper max-h-[65vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <MyComponent estimateSchedules={estimateSchedules} />
        </div>
      </div>
    </>
  );
};

const MyComponent = ({ estimateSchedules }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {estimateSchedules?.data?.length > 0 ? (
        estimateSchedules.data.map((department, departmentIndex) => (
          <div
            key={department?._id}
            className={`bg-white border border-gray-200 rounded-lg shadow-lg p-4`}
          >
            {/* Department Title */}
            <h3 className="text-xl font-bold mb-4">{department.description}</h3>

            {/* Units under Department */}
            <div className="space-y-4">
              {department?.available_codes?.map((unit, unitIndex) => (
                <div
                  key={unit._id}
                  className={`border-b py-2 ${
                    unitIndex % 2 === 0 ? "bg-gray-50" : "bg-white"
                  } hover:bg-gray-100 flex justify-between`}
                >
                  <h4 className="font-semibold">{unit?.description}</h4>
                  <p className="text-sm text-gray-500">{unit?.naturalCode}</p>
                </div>
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="text-center text-red-500 py-4">No data</div>
      )}
    </div>
  );
};

const AssignCodesToEstimateScheduleAssign = ({
  setOpen,
  refetch,
  data,
}: any) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(-1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("description");
  const [sortOrder, setSortOrder] = useState("asc");

  const [codes, setCodes] = useState([]);

  const { data: accountSubSubItems } = useNaturalAccountSubSubItemsQuery({
    page,
    limit,
    searchTerm,
    sortField,
    sortOrder,
  });

  const [assignData, { data: assignedData, isSuccess, isLoading, error }] =
    useAssignItemsToEstimateScheduleMutation();
  const formik = useFormik({
    initialValues: { id: "" },
    onSubmit: async ({ id }) => {
      await assignData({ id, items: codes });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${assignedData?.message}` || "Completed";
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

  const { values, setValues, handleSubmit } = formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <h1 className="text-center text-lg text-[#000] font-medium my-3">
        Assign Account Sub Sub Items(s) to Estimate Schedule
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
            {data?.data &&
              data?.data.map((item: any, i: number) => (
                <Option key={i} value={item?._id} label={`${item.description}`}>
                  {item.description}
                </Option>
              ))}
          </Select>
        </div>
        <div>
          <label htmlFor="code" className={`${styles.label}`}>
            Select Items
          </label>
          <Select
            mode="multiple"
            id="code"
            showSearch
            placeholder="Select Item"
            optionFilterProp="label"
            style={{
              width: "100%",
            }}
            value={codes}
            onChange={(selectedOptions: any) => {
              if (selectedOptions.includes("")) {
                // If "Select All" is selected, set employees to all options including "Select All"
                setCodes(
                  accountSubSubItems?.data
                    .map((item: any) => item.id)
                    .concat("")
                );
              } else {
                // Update the state with the selected options
                setCodes(selectedOptions);
              }
            }}
            onSearch={(value) => setSearchTerm(value)} // Update search term on search input
            filterOption={
              (input, option) =>
                (option?.label as string)
                  ?.toLowerCase()
                  ?.includes(searchTerm.toLowerCase()) // Use searchTerm state for filtering
            }
          >
            {/* "Select All" option */}
            <Option value="" label="Select All">
              Select All
            </Option>
            {accountSubSubItems &&
              accountSubSubItems?.data?.length > 0 &&
              accountSubSubItems?.data
                .filter(
                  (accountItem) =>
                    !searchTerm ||
                    `${accountItem.naturalCode} - ${accountItem.description}`
                      .toLowerCase()
                      .includes(searchTerm.toLowerCase())
                )
                .map((accountItem, i) => (
                  <Option
                    key={i}
                    value={accountItem.id}
                    label={`${accountItem.naturalCode} - ${accountItem.description}`}
                    title={`${accountItem.description}`}
                  >
                    {accountItem.description}
                  </Option>
                ))}
          </Select>
        </div>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px] ">
          <button
            type="submit"
            className={`${styles.small_btn} disabled:!bg-gray-200 disabled:pointer-events-none`}
            disabled={isLoading || codes?.length < 1 || !values?.id}
          >
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EstimateScheduleAssignment;
