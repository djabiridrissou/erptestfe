import { formatNumber } from "../../utils/helperFunction";
import {
  useFetchStockBatchDataQuery,
  useUpdateStockBatchMutation,
} from "../../redux/features/inventory/stock";
import { useState } from "react";
import { Pagination } from "antd";
import { styles } from "../../styles";
import { AiOutlineSearch } from "react-icons/ai";
import { parseDate } from "../../utils/generalData";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect } from "react";
import Swal from "sweetalert2";
import { Input } from "antd";
import { useUpdateAttachedRFQtoPRMutation } from "../../redux/features/p2p/rfq";
import EditModal from "../../utils/EditModal";
import { FaEdit } from "react-icons/fa";

const StockItemDetails = ({ stock, setOpen, refetch }: any) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(1000);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setField] = useState("createdAt");
  const [sortOrder, setSorOder] = useState("asc");

  const [edit, setEdit] = useState(false);
  const [batch, setBatch] = useState({});

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const { data: batchDetails, refetch: refetchBatches } =
    useFetchStockBatchDataQuery({
      product_id: stock._id,
      page,
      limit,
      searchTerm,
      sortField,
      sortOrder,
      project_id: "",
    });

  const handleEditPopUp = (bank: any) => {
    setBatch(bank);
    setEdit(true);
  };

  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      // setOrder()
      setOpen(false);
    }
  };

  return (
    <>
      {edit && (
        <EditModal
          open={edit}
          setOpen={setEdit}
          Component={UpdateStockBatchQuantity}
          itemData={batch}
          refetch={refetchBatches}
        />
      )}
      <div
        className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
        onClick={handleClose}
      >
        <div className="fixed top-0 right-0 h-screen max-sm:w-10/12 w-[70%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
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
                        <th className={`${styles.th} border text-right`}>
                          GRN
                        </th>
                        <th className={`${styles.wide_tb_th} border`}>
                          Project
                        </th>
                        <th className={`${styles.th} text-center border`}>
                          Actions
                        </th>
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
                            <td className={`${styles.td} border`}>
                              <span className="flex items-center justify-center gap-4">
                                <span
                                  className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                                  title="Edit"
                                  onClick={() => handleEditPopUp(batch)}
                                >
                                  <FaEdit size={14} className="" />
                                </span>
                              </span>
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
                      batchDetails?.pagination &&
                      batchDetails?.pagination?.total
                    }
                    onChange={handleChangePage}
                    showSizeChanger={false}
                  />
                </div>
              </div>

              <br />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const schema = Yup.object().shape({
  newQuantity: Yup.number()
    .typeError("Stock batch new quantity must be a number.")
    .required("Stock batch new quantity required.")
    .integer("Stock batch new quantity must be a whole number.")
    // .min(1, "Stock batch new quantity must be at least 1."),
});

const UpdateStockBatchQuantity = ({ setOpen, itemData, refetch }) => {
  const [updateBatchQuantity, { data, isSuccess, isLoading, error }] =
    useUpdateStockBatchMutation();

  const formik = useFormik({
    initialValues: {
      oldQuantity: (itemData?.remaining_quantity as number) || "",
      newQuantity: "",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      Swal.fire({
        title: "Confirm Quantity Update",
        text: `Are you sure you want to update the batch quantity to ${values.newQuantity}?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#28a745",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, Update",
        cancelButtonText: "Cancel",
        backdrop: "rgba(0, 0, 0, 0.9)", // Darker background overlay (higher opacity)
        customClass: {
          popup: "swal-custom-popup",
        },
      }).then(async (result) => {
        if (result.isConfirmed) {
          await updateBatchQuantity({
            id: itemData?._id,
            newQuantity: values.newQuantity,
          });
        }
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
          setOpen(false);
          refetch();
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
  const { errors, touched, values, handleSubmit, handleChange } = formik;

  return (
    <div>
      <div className="p-4">
        <div className="flex items-center justify-center fade-in">
          <img src="/images/jodi-logo.png" alt="" />
        </div>
        <h1 className="text-center text-xl text-[#000] font-bold my-3 uppercase">
          Update Batch Quantity
        </h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className={`${styles.label}`}>Current Quantity</label>
            <Input
              type="number"
              name="oldQuantity"
              value={values.oldQuantity}
              placeholder="Ex: 30"
              onChange={handleChange}
              disabled
            />
            {errors.oldQuantity && touched.oldQuantity && (
              <div className="text-red-500 pt-2 fade-in">
                {errors.oldQuantity as string}
              </div>
            )}
          </div>
          <div>
            <label className={`${styles.label}`}>
              Quantity Adjustment
              <span className="text-[red]">*</span>
            </label>
            <p className="text-black text-sm mb-2 font-bold">
              Enter the change in quantity (e.g., <b>8</b> to increase by 8,{" "}
              <b>-8</b> to decrease by 8).
            </p>
            <Input
              type="number"
              name="newQuantity"
              value={values.newQuantity}
              placeholder="Enter +8 to add, -8 to remove"
              onChange={handleChange}
            />
            {errors.newQuantity && touched.newQuantity && (
              <div className="text-red-500 pt-2 fade-in">
                {errors.newQuantity}
              </div>
            )}
          </div>
          <br /> New quantity after adjustment: <b>{Number(values.oldQuantity) + Number(values.newQuantity) || values.oldQuantity}</b>
          <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
            <button
              type="submit"
              className={`${styles.small_btn}`}
              disabled={isLoading}
            >
              {isLoading ? "Please wait" : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StockItemDetails;
