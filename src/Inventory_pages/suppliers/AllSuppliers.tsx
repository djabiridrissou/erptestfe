import { FaEdit, FaFile } from "react-icons/fa";
import CustomModal from "../../utils/CustomModal";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useEffect, useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import AddSupplier from "./AddSupplier";
import { formatDate2 } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import EditModal from "../../utils/EditModal";
import EditStock from "../EditStock";

const suppliers = [
  {
    supplierName: "Global Supplies Ltd",
    address: "KUMASI",
    contactPerson: "Rajesh Kumar",
    contactNumber: "+91 9876543210",
    contactEmail: "rajesh.kumar@globalsupplies.com",
    itemsSupplied: "IT Equipment, Office Supplies",
    locationType: "Offshore",
    leadTime: "5 days",
    currency: "INR",
    status: "Active",
  },
  {
    supplierName: "ABC Industries",
    address: "KUMASI",
    contactPerson: "John Doe",
    contactNumber: "+1 234 567 8900",
    contactEmail: "jdoe@abcindustries.com",
    itemsSupplied: "Construction Materials",
    locationType: "Onshore",
    leadTime: "2 days",
    currency: "USD",
    status: "Active",
  },
  {
    supplierName: "Zenith Corp",
    address: "KUMASI",
    contactPerson: "Emma Watson",
    contactNumber: "+44 20 1234 5678",
    contactEmail: "emma.watson@zenithcorp.com",
    itemsSupplied: "Electrical Supplies",
    locationType: "Onshore",
    leadTime: "7 days",
    currency: "GBP",
    status: "Pending Verification",
  },
  {
    supplierName: "Pacific Trade Inc.",
    address: "KUMASI",
    contactPerson: "Li Wei",
    contactNumber: "+86 21 6543 2109",
    contactEmail: "li.wei@pacifictrade.cn",
    itemsSupplied: "Heavy Machinery",
    locationType: "Offshore",
    leadTime: "10 days",
    currency: "CNY",
    status: "Active",
  },
  {
    supplierName: "Delta Co.",
    address: "KUMASI",
    contactPerson: "Emily Davis",
    contactNumber: "+1 567 890 1234",
    contactEmail: "emily.davis@deltaco.com",
    itemsSupplied: "Specialty Chemicals",
    locationType: "Onshore",
    leadTime: "1 day",
    currency: "USD",
    status: "Inactive",
  },
];

const AllSuppliers = () => {
  PageTitle("Suppliers | Inventory");
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState(false);
  const [supplier, setSupplier] = useState(false);

  const [upload, setUpload] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");

  const handleEditPopUp = (item: any) => {
    setSupplier(item);
    setEdit(true);
  };

  const { data: suppliersData, refetch } = useFetchSuppliersQuery({
    page,
    limit,
    searchTerm,
  });

  console.log("suppliers data", suppliersData);
  const [
    deleteSupplier,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useDeleteSuppliersMutation();

  const handleDeleteButtonClick = async (item: any) => {
    const result = await Swal.fire({
      title: "Delete Supplier",
      text: `Are you sure you want to delete the supplier ${item.name} ?.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteSupplier({ id: item?._id });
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
      {add && <AddSupplier setOpen={setAdd} refetch={refetch}/>}
      {edit && <EditSupplier setOpen={setEdit} refetch={refetch} itemData={supplier}/>}


      {upload && (
        <CustomModal
          open={upload}
          setOpen={setUpload}
          Component={LoadSuppliers}
          refetch={refetch}
        />
      )}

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
            <button
              className={`${styles.primary_button}`}
              onClick={() => setUpload(true)}
            >
              <FaFile size={15} />
              <span className="ml-2 max-md:hidden font-medium">Load</span>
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
                  Supplier Name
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
                  Address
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
                  Contact Person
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
                  Contact Number
                </th>
                <th className={`${styles.wide_tb_th} border`}>Contact Email</th>
                <th className={`${styles.wide_tb_th} border`}>
                  Items/Service Supplied
                </th>
                <th className={`${styles.wide_tb_th} border`}>Location Type</th>
                <th className={`${styles.wide_tb_th} border`}>Cureency</th>
                <th className={`${styles.wide_tb_th} border`}>Status</th>
                <th className={`${styles.wide_tb_th} border`}>Created At</th>
                <th className={`${styles.wide_tb_th} border`}>Updated At</th>
                <th className={`${styles.th} text-center`}>Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {suppliersData?.data?.map((item, index) => (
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
                    className={`${styles.td} border truncate-25`}
                    title={item.name}
                    style={{
                      position: "sticky",
                      left: 50,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.name}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.address}
                    style={{
                      position: "sticky",
                      left: 170,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.address}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.contact_person}
                    style={{
                      position: "sticky",
                      left: 290,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.contact_person}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.contact_number}
                    style={{
                      position: "sticky",
                      left: 410,
                      zIndex: 10,
                      background: index % 2 === 0 ? "#fff" : "#f7fafc",
                    }}
                  >
                    {item?.contact_number}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.contact_email}
                  >
                    {item.contact_email}
                  </td>
                  <td
                    className={`${styles.td} border truncate-25`}
                    title={item.services}
                  >
                    {item?.services}
                  </td>
                  <td className={`${styles.td} border truncate-25`}>
                    {item?.location_type}
                  </td>
                  <td className={`${styles.td} border`}>{item?.currency}</td>
                  <td className={`${styles.td} border truncate-25`}>
                    {item?.status}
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
              suppliersData?.pagination && suppliersData?.pagination?.total
            }
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

import { useFormik } from "formik";
import * as Yup from "yup";
import { useLoadEmployeeDataMutation } from "../../redux/features/employee/employeeApi";
import {
  useDeleteSuppliersMutation,
  useFetchSuppliersQuery,
  useLoadSuppliersMutation,
} from "../../redux/features/finance/suppliers";
import EditSupplier from "./EditSupplier";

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

const LoadSuppliers = ({ setOpen, refetch }: any) => {
  const [loadSuppliers, { data, isSuccess, isLoading, error }] =
    useLoadSuppliersMutation();

  const formik = useFormik({
    initialValues: { doc: null },
    validationSchema: schema,
    onSubmit: async ({ doc }) => {
      await loadSuppliers({ doc });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Data Import Completed";
      Swal.fire({
        title: message,
        icon: "success",
        // timer: 5000,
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

export default AllSuppliers;
