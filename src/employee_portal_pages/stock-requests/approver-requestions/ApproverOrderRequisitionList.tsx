import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { AiOutlineSearch } from "react-icons/ai";
import { FaTrashAlt, FaEdit } from "react-icons/fa";
import { CiViewList } from "react-icons/ci";
import { Pagination } from "antd";
import { useDeletePurchaseRequestMutation } from "@/redux/features/catalog/requisitons";
import { formatDate2, formatDate4 } from "@/utils/helperFunction";
import OrderDetails from "../requisitions/OrderDetails";
import EditOrderRequest from "../requisitions/EditOrderRequest";
import {
  useFetchMyStockRequestsQuery,
  useFetchApproverStockRequestsQuery,
} from "@/redux/features/employee-portal-api/requisitons";
import { styles } from "@/styles";

// A reusable badge component for status
const StatusBadge = ({ status, so_req_no }) => {
  const baseClasses =
    "px-3 py-1 text-xs font-semibold rounded-full text-white inline-block";
  let colorClass = "";
  switch (status) {
    case "Approved":
      colorClass = "bg-green-600";
      break;
    case "Denied":
      colorClass = "bg-red-600";
      break;
    case "Pending":
      colorClass = "bg-yellow-500";
      break;
    case "Issued":
      colorClass = "bg-indigo-500";
      break;
    default:
      colorClass = "bg-gray-500";
      break;
  }
  return <span className={`${baseClasses} ${colorClass}`}>{so_req_no}</span>;
};

const ApproverOrderRequisitionList = ({ status }) => {
  // --- State Management ---
  const [viewDetails, setViewDetails] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10); // Start with a smaller default limit for tables
  const [searchTerm, setSearchTerm] = useState("");

  // --- API Hooks ---
  const { data, isLoading, refetch } = useFetchApproverStockRequestsQuery({
    page,
    limit,
    searchTerm,
    sortField: "createdAt",
    sortOrder: "desc",
    status,
  });

  const [
    deleteRequest,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useDeletePurchaseRequestMutation();

  // --- Handlers ---
  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setViewDetails(true);
  };

  const handleEditOrder = (order) => {
    setSelectedOrder(order);
    setEditModalOpen(true);
  };

  const handleDeleteOrder = (orderId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        await deleteRequest(orderId);
      }
    });
  };

  // --- Effects ---
  useEffect(() => {
    if (isDeletingSuccess) {
      refetch();
      Swal.fire(
        "Deleted!",
        deletedData?.message || "The request has been deleted.",
        "success"
      );
    }
    if (deletionError) {
      const errorMsg =
        (deletionError as any)?.data?.error || "Something went wrong!";
      Swal.fire("Oops...", errorMsg, "error");
    }
  }, [isDeletingSuccess, deletionError, deletedData, refetch]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, limit, status]);

  return (
    <>
      {viewDetails && (
        <OrderDetails
          setOpen={setViewDetails}
          order={selectedOrder}
          refetch={refetch}
        />
      )}
      {editModalOpen && (
        <EditOrderRequest setOpen={setEditModalOpen} itemData={selectedOrder} />
      )}

      <main className="bg-white p-4 shadow-sm rounded-lg">
        {/* --- Toolbar: Search and Limit --- */}
        <div className="flex flex-col md:flex-row justify-between mb-4 items-center gap-4">
          <div className="flex gap-2 items-center text-sm">
            <span>Show</span>
            <select
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className="px-3 py-1.5 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span>entries</span>
          </div>
          <div className="relative w-full md:w-64">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by request no, etc..."
              className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
            />
            <AiOutlineSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" />
          </div>
        </div>

        {/* --- Responsive Table --- */}
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className={`${styles.table} border-collapse`}>
            <thead className={`${styles.thead} text-xs`}>
              <tr>
                <th className={styles.th}>No</th>
                <th scope="col" className={`${styles.wide_tb_th2} border`}>
                  Request NO
                </th>
                <th className={`${styles.wide_tb_th} border`}>Date</th>
                <th scope="col" className={`${styles.wide_tb_th} border`}>
                  Description
                </th>
                <th scope="col" className={`${styles.th} border`}>
                  Expected Date
                </th>
                <th scope="col" className={`${styles.wide_tb_th} border`}>
                  Requester
                </th>
                <th
                  scope="col"
                  className={`${styles.wide_tb_th} border text-center`}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10">
                    Loading...
                  </td>
                </tr>
              ) : data?.data?.length > 0 ? (
                data.data.map((order, index) => (
                  <tr
                    key={order._id}
                    className="bg-white border-b hover:bg-gray-50"
                  >
                    <td className={`${styles.td} border`}>
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td className={`${styles.td} border`}>
                      <StatusBadge
                        status={order.status}
                        so_req_no={order.so_req_no}
                      />
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={order.createdAt}
                    >
                      {formatDate4(order?.createdAt)}
                    </td>
                    <td
                      className={`${styles.td} border truncate-25`}
                      title={order.description}
                    >
                      {order.description || "N/A"}
                    </td>
                    <td className={`${styles.td} border truncate-25`}>
                      {formatDate2(order?.due_date)}
                    </td>

                    <td className={`${styles.td} border truncate-25`}>
                      {`${order?.requester?.firstname} ${order?.requester?.lastname}`}
                    </td>
                    <td className={`${styles.td} border`}>
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => handleViewDetails(order)}
                          className="text-gray-500 hover:text-blue-600"
                          title="View Details"
                        >
                          <CiViewList size={20} />
                        </button>
                        {order.status == "Pending" && (
                          <>
                            <button
                              onClick={() => handleEditOrder(order)}
                              className="text-gray-500 hover:text-green-600"
                              title="Edit Request"
                            >
                              <FaEdit size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteOrder(order._id)}
                              className="text-gray-500 hover:text-red-600"
                              title="Delete Request"
                            >
                              <FaTrashAlt size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-500">
                    No stock requests found for this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* --- Pagination --- */}
        {!isLoading && data?.pagination?.total && (
          <div className="flex mt-6 justify-end">
            <Pagination
              current={page}
              pageSize={limit}
              total={data?.pagination?.total}
              onChange={(page) => setPage(page)}
              showSizeChanger={false}
            />
          </div>
        )}
      </main>
    </>
  );
};

export default ApproverOrderRequisitionList;

// import React, { useState, useEffect } from "react";
// import Swal from "sweetalert2";
// import { AiOutlineSearch } from "react-icons/ai";
// import { FaClipboardList, FaTrash, FaUserCircle } from "react-icons/fa";
// import { CiViewList } from "react-icons/ci";
// import { Pagination } from "antd";
// import { useDeletePurchaseRequestMutation } from "@/redux/features/catalog/requisitons";
// import { formatDate2 } from "@/utils/helperFunction";
// import OrderDetails from "./OrderDetails";
// import { useFetchMyStockRequestsQuery } from "@/redux/features/employee-portal-api/requisitons";

// const OrderRequisitionList = ({ status }) => {
//   // --- State Management ---
//   const [viewDetails, setViewDetails] = useState(false);
//   const [selectedOrder, setSelectedOrder] = useState(null);
//   const [page, setPage] = useState(1);
//   const [limit, setLimit] = useState(25);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [sortField, setSortField] = useState("createdAt");
//   const [sortOrder, setSortOrder] = useState("desc");
//   // Sorting state can also be added here if needed

//   // --- API Hooks ---
//   const { data, refetch } = useFetchMyStockRequestsQuery({
//     page,
//     limit,
//     searchTerm,
//     sortField: "createdAt",
//     sortOrder: "desc",
//     status, // The key change: status is now a prop
//   });

//   const [
//     deleteRequest,
//     { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
//   ] = useDeletePurchaseRequestMutation();

//   // --- Handlers ---
//   const handleViewDetails = (order) => {
//     setSelectedOrder(order);
//     setViewDetails(true);
//   };

//   const handleDeleteOrder = async (orderId) => {
//     const result = await Swal.fire({
//       title: "Are you sure?",
//       text: "You won't be able to revert this!",
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#d33",
//       cancelButtonColor: "#6b6a66",
//       confirmButtonText: "Yes, delete it!",
//     });

//     if (result.isConfirmed) {
//       await deleteRequest(orderId);
//     }
//   };

//   // --- Effects for API feedback ---
//   useEffect(() => {
//     if (isDeletingSuccess) {
//       refetch(); // Refetch the list after successful deletion
//       Swal.fire({
//         title: "Deleted!",
//         text: deletedData?.message || "The request has been deleted.",
//         icon: "success",
//         timer: 3000,
//       });
//     }
//     if (deletionError) {
//       if ("data" in deletionError) {
//         const errorMsg = deletionError?.data?.error || "Something went wrong!";
//         Swal.fire("Oops...", errorMsg, "error");
//       }
//     }
//   }, [isDeletingSuccess, deletionError, deletedData, refetch]);

//   // Reset page to 1 when search term or limit changes
//   useEffect(() => {
//     setPage(1);
//   }, [searchTerm, limit, status]);

//   const getStatusBadgeClass = (status) => {
//     switch (status) {
//       case "Approved":
//         return "bg-green-700";
//       case "Denied":
//         return "bg-red-600";
//       default:
//         return "bg-amber-500";
//     }
//   };

//   return (
//     <>
//       {viewDetails && (
//         <OrderDetails setOpen={setViewDetails} order={selectedOrder} />
//       )}
//       <main className="bg-white p-4 shadow-sm rounded-md">
//         {/* --- Toolbar: Search and Limit --- */}
//         <div className="flex justify-between mb-4 items-center">
//           <div className="flex gap-2 items-center">
//             <span className="text-gray-700 text-sm font-medium">Show</span>
//             <select
//               value={limit}
//               onChange={(e) => setLimit(parseInt(e.target.value))}
//               className="text-sm px-3 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
//             >
//               <option value={25}>25</option>
//               <option value={50}>50</option>
//               <option value={100}>100</option>
//             </select>
//             <span className="text-gray-700 text-sm font-medium">entries</span>
//           </div>
//           <div className="relative w-64">
//             <input
//               type="text"
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               placeholder="Search by request no, description..."
//               className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
//             />
//             <AiOutlineSearch
//               size={18}
//               className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
//             />
//           </div>
//         </div>
//         <hr className="mb-4" />

//         {/* --- Requisition List --- */}
//         <div className="max-h-[60vh] overflow-y-auto">
//           {data?.data?.length > 0 ? (
//             data.data.map((order) => (
//               <div
//                 key={order._id}
//                 className="px-6 py-4 border-b hover:bg-gray-50 transition-colors duration-150"
//               >
//                 <div className="flex justify-between items-center">
//                   <div className="flex gap-6 w-1/3">
//                     <div>
//                       <span
//                         className={`${getStatusBadgeClass(
//                           order?.status
//                         )} px-3 py-1 text-xs font-semibold rounded-full flex items-center text-white`}
//                       >
//                         <FaClipboardList className="text-xs mr-1" />
//                         {order?.so_req_no}
//                       </span>
//                       <p className="text-xs text-gray-600 mt-1.5">
//                         <span className="font-medium">Priority:</span>{" "}
//                         <span
//                           className={
//                             order.priority === "High"
//                               ? "text-red-600 font-semibold"
//                               : ""
//                           }
//                         >
//                           {order.priority}
//                         </span>
//                       </p>
//                     </div>
//                     <div>
//                       <p className="text-xs text-gray-600">
//                         <span className="font-medium">Due:</span>{" "}
//                         {formatDate2(order?.due_date)}
//                       </p>
//                       <p className="text-xs text-gray-500">
//                         <span className="font-medium">Submitted:</span>{" "}
//                         {formatDate2(order.createdAt)}
//                       </p>
//                     </div>
//                   </div>
//                   <div className="text-xs w-1/3 px-4">
//                     <p className="font-medium text-gray-800 mb-1">
//                       Description:
//                     </p>
//                     <p
//                       className="truncate-60 text-gray-600"
//                       title={order.description}
//                     >
//                       {order?.description}
//                     </p>
//                     {order?.status === "Denied" && (
//                       <p className="text-xs text-red-600 mt-1">
//                         <span className="font-medium">Comment:</span>{" "}
//                         {order?.comments}
//                       </p>
//                     )}
//                   </div>
//                   <div className="flex items-center gap-4 w-1/3 justify-end">
//                     <div className="flex gap-2">
//                       <button
//                         className="text-xs border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white py-1.5 px-3 rounded flex items-center transition-colors duration-200"
//                         onClick={() => handleViewDetails(order)}
//                         title="View Details"
//                       >
//                         <CiViewList size={14} className="mr-1" /> Details
//                       </button>
//                       {/* Conditionally render delete button. It's not available for approved items. */}
//                       {order?.status !== "Approved" && (
//                         <button
//                           className="text-xs border border-red-600 text-red-600 hover:bg-red-600 hover:text-white py-1.5 px-3 rounded flex items-center transition-colors duration-200"
//                           onClick={() => handleDeleteOrder(order._id)}
//                           title="Delete Request"
//                         >
//                           <FaTrash size={12} className="mr-1" /> Delete
//                         </button>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))
//           ) : (
//             <div className="flex justify-center items-center py-12 text-gray-500">
//               No stock requests found.
//             </div>
//           )}
//         </div>

//         {/* --- Pagination --- */}
//         {data?.pagination?.total > limit && (
//           <div className="flex mt-6 justify-end">
//             <Pagination
//               current={page}
//               pageSize={limit}
//               total={data?.pagination?.total}
//               onChange={(page) => setPage(page)}
//               showSizeChanger={false}
//             />
//           </div>
//         )}
//       </main>
//     </>
//   );
// };

// export default OrderRequisitionList;
