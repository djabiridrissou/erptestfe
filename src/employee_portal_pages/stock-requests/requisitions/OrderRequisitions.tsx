import React, { useState } from "react";

// --- Import your hooks and the new list component ---
import { useFetchMyStockRequestsQuery } from "@/redux/features/employee-portal-api/requisitons";
import OrderRequisitionList from "./OrderRequisitionList";
import { capitalizeFirstLetter } from "@/utils/helperFunction";

// Define tab configuration to avoid repetition in JSX
const TABS = [
  { id: "all", label: "All" },
  {
    id: "pending",
    label: "Pending",
    activeColor: "border-amber-500 text-amber-600",
    badgeColor: "bg-amber-100 text-amber-800",
  },
  {
    id: "approved",
    label: "Approved",
    activeColor: "border-green-500 text-green-600",
    badgeColor: "bg-green-100 text-green-800",
  },
  {
    id: "denied",
    label: "Denied",
    activeColor: "border-red-500 text-red-600",
    badgeColor: "bg-red-100 text-red-800",
  },
  {
    id: "issued",
    label: "Issued",
    activeColor: "border-indigo-500 text-indigo-600",
    badgeColor: "bg-indigo-100 text-indigo-800",
  },
];

const OrderRequisitions = () => {
  const [activeTab, setActiveTab] = useState("");

  // Single, efficient API call to get the totals for the tab badges
  const { data } = useFetchMyStockRequestsQuery({
    limit: 1, // We only need the totals, not the full data payload
    page: 1,
  });

  const totals = data?.totals || {};
  // const allCount =
  //   (totals.pending || 0) + (totals.approved || 0) + (totals.denied || 0);

  const getTabCount = (tabId) => {
    // if (tabId === "all") return allCount;
    return totals[tabId] || 0;
  };

  return (
    <div className="px-4">
      <nav className="mb-4">
        <div className="flex border-b">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ease-in-out ${
                activeTab === tab.id
                  ? `${
                      tab.activeColor || "border-gray-800 text-gray-800"
                    } border-b-2 font-semibold`
                  : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {data?.totals && (
                <span
                  className={`ml-2 text-xs font-medium px-2 py-0.5 rounded-full ${
                    tab.badgeColor || "bg-gray-100 text-gray-800"
                  }`}
                >
                  {getTabCount(tab.id)}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Render the single, reusable list component */}
      <OrderRequisitionList
        key={activeTab} // Using key ensures the component re-mounts and resets state on tab change
        status={activeTab === "all" ? "" : capitalizeFirstLetter(activeTab)}
      />
    </div>
  );
};

export default OrderRequisitions;

// import { Pagination } from "antd";
// import { useEffect, useState } from "react";
// import { AiOutlineSearch } from "react-icons/ai";
// import { FaClipboardList, FaTrash, FaUserCircle } from "react-icons/fa";
// import {
//   useDeletePurchaseRequestMutation,
// } from "@/redux/features/catalog/requisitons";

// import { formatDate2 } from "@/utils/helperFunction";
// import OrderDetails from "./OrderDetails";
// import { CiViewList } from "react-icons/ci";
// import Swal from "sweetalert2";
// import { useFetchMyStockRequestsQuery } from "@/redux/features/employee-portal-api/requisitons";

// const OrderRequistions = () => {
//   const { data } = useFetchMyStockRequestsQuery({
//     page: 1,
//     limit: 1,
//     searchTerm: "",
//     sortField: "createdAt",
//     sortOrder: "asc",
//     type: "Inventory",
//     scope: "",
//     status: "",
//   });

//   const [activeTab, setActiveTab] = useState<string>("all");

//   const handleTabClick = (tab: string) => {
//     setActiveTab(tab);
//   };

//   return (
//     <div className="px-4 ">
//       <nav className="mb-4">
//         <div className="flex border-b">
//           <button
//             className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ease-in-out ${
//               activeTab === "all"
//                 ? "border-b-2 border-gray-800 text-gray-800 font-semibold"
//                 : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
//             }`}
//             onClick={() => handleTabClick("all")}
//           >
//             All
//             {data?.totals && (
//               <span className="ml-2 bg-gray-100 text-gray-800 text-xs font-medium px-2 py-0.5 rounded-full">
//                 {data.totals.pending +
//                   data.totals.approved +
//                   data.totals.denied || 0}
//               </span>
//             )}
//           </button>
//           <button
//             className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ease-in-out ${
//               activeTab === "pending"
//                 ? "border-b-2 border-amber-500 text-amber-600 font-semibold"
//                 : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
//             }`}
//             onClick={() => handleTabClick("pending")}
//           >
//             Pending
//             {data?.totals && (
//               <span className="ml-2 bg-amber-100 text-amber-800 text-xs font-medium px-2 py-0.5 rounded-full">
//                 {data.totals.pending || 0}
//               </span>
//             )}
//           </button>
//           <button
//             className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ease-in-out ${
//               activeTab === "approved"
//                 ? "border-b-2 border-green-500 text-green-600 font-semibold"
//                 : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
//             }`}
//             onClick={() => handleTabClick("approved")}
//           >
//             Approved
//             {data?.totals && (
//               <span className="ml-2 bg-green-100 text-green-800 text-xs font-medium px-2 py-0.5 rounded-full">
//                 {data.totals.approved || 0}
//               </span>
//             )}
//           </button>
//           <button
//             className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ease-in-out ${
//               activeTab === "denied"
//                 ? "border-b-2 border-red-500 text-red-600 font-semibold"
//                 : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
//             }`}
//             onClick={() => handleTabClick("denied")}
//           >
//             Denied
//             {data?.totals && (
//               <span className="ml-2 bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded-full">
//                 {data.totals.denied || 0}
//               </span>
//             )}
//           </button>
//         </div>
//       </nav>

//       {activeTab === "all" && <AllOrderRequisons />}
//       {activeTab === "pending" && <PendingOrderRequisons />}
//       {activeTab === "approved" && <ApprovedOrderRequisons />}
//       {activeTab === "denied" && <DeniedOrderRequisons />}
//     </div>
//   );
// };

// const AllOrderRequisons = () => {
//   const [view, setView] = useState(false);
//   const [order, setOrder] = useState({});
//   const [page, setPage] = useState(1);
//   const [limit, setLimit] = useState(25);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [sortField, setSortField] = useState("createdAt");
//   const [sortOrder, setSortOrder] = useState("desc");

//   const handleViewDetails = async (order) => {
//     setView(true);
//     setOrder(order);
//   };

//   const handleChangePage = (page) => {
//     setPage(page);
//   };

//   const { data, refetch } = useFetchMyStockRequestsQuery({
//     page,
//     limit,
//     searchTerm,
//     sortField,
//     sortOrder,
//     status: "",
//   });

//   const [
//     deleteRequest,
//     { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
//   ] = useDeletePurchaseRequestMutation();

//   const handleDeleteOrder = async (orderId) => {
//     const result = await Swal.fire({
//       title: "Delete Purchase Request",
//       text: "Do you want to delete this purchase request?",
//       icon: "question", //warning
//       showCancelButton: true,
//       confirmButtonColor: "#d33",
//       cancelButtonColor: "#6b6a66",
//       confirmButtonText: "Yes, delete it!",
//       cancelButtonText: "Cancel",
//     });

//     if (result.isConfirmed) {
//       await deleteRequest(orderId);
//       refetch();
//     }
//   };

//   useEffect(() => {
//     if (isDeletingSuccess) {
//       const message = `${deletedData?.message}` || "Completed";
//       Swal.fire({
//         title: message,
//         icon: "success",
//         timer: 5000,
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       });
//     }
//     if (deletionError) {
//       if ("data" in deletionError) {
//         const errorData = deletionError as any;
//         Swal.fire({
//           title: "Oops...",
//           text: errorData?.data?.error || "Something went wrong!",
//           icon: "error",
//           confirmButtonColor: "#727cf5",
//           showConfirmButton: true,
//         });
//       }
//     }
//   }, [isDeletingSuccess, deletionError, deletedData]);

//   return (
//     <div>
//       {view && <OrderDetails setOpen={setView} order={order} />}
//       <main className="bg-white p-4 shadow-sm rounded-md">
//         <div className="flex justify-between mb-4 items-center">
//           <div className="flex gap-2 items-center">
//             <span className="text-gray-700 text-sm font-medium">Show</span>
//             <select
//               name="limit"
//               id="limit"
//               value={limit}
//               onChange={(e) => setLimit(parseInt(e.target.value))}
//               className="text-sm px-3 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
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
//               name="search"
//               id="search"
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               placeholder="Search..."
//               className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
//             />
//             <AiOutlineSearch
//               size={18}
//               className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
//             />
//           </div>
//         </div>
//         <hr className="mb-4" />
//         <div className="max-h-[60vh] overflow-y-auto">
//           {data?.data?.map((order) => (
//             <div
//               key={order._id}
//               className="px-6 py-4 border-b hover:bg-gray-50 transition-colors duration-150"
//             >
//               <div className="flex justify-between items-center">
//                 {/* Left Section - Request Info */}
//                 <div className="flex gap-6 w-1/3">
//                   <div>
//                     <span
//                       className={`
//                         ${
//                           order?.status === "Approved"
//                             ? "bg-green-700"
//                             : order?.status === "Denied"
//                             ? "bg-red-600"
//                             : "bg-amber-500"
//                         }
//                         px-3 py-1 text-xs font-semibold rounded-full flex gap-1 items-center justify-center text-white`}
//                     >
//                       <FaClipboardList className="text-xs mr-1" />
//                       {order?.po_req_no}
//                     </span>
//                     <p className="text-xs text-gray-600 mt-1.5">
//                       <span className="font-medium">Priority:</span>{" "}
//                       <span
//                         className={`${
//                           order.priority === "High"
//                             ? "text-red-600 font-semibold"
//                             : ""
//                         }`}
//                       >
//                         {order.priority}
//                       </span>
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-600">
//                       <span className="font-medium">Due:</span>{" "}
//                       {formatDate2(order?.due_date)}
//                     </p>
//                     <p className="text-xs text-gray-500">
//                       <span className="font-medium">Submitted:</span>{" "}
//                       {formatDate2(order.createdAt)}
//                     </p>
//                   </div>
//                 </div>

//                 {/* Middle Section - Reason */}
//                 <div className="text-xs w-1/3 px-4">
//                   <p className="font-medium text-gray-800 mb-1">Description:</p>
//                   <p
//                     className="truncate-60 text-gray-600"
//                     title={order.description}
//                   >
//                     {order?.description}
//                   </p>
//                   {order?.status === "Denied" && (
//                     <p className="text-xs text-red-600 mt-1">
//                       <span className="font-medium">Comment:</span>{" "}
//                       {order?.comments}
//                     </p>
//                   )}
//                 </div>

//                 {/* Right Section - User Info & Actions */}
//                 <div className="flex items-center gap-4 w-1/3 justify-end">
//                   <div className="flex items-center gap-2">
//                     <FaUserCircle size={18} className="text-gray-700" />
//                     <div className="flex flex-col">
//                       <p className="text-xs text-gray-600">
//                         <span className="font-medium">Requested By:</span>{" "}
//                         {order?.created_by?.firstname +
//                           " " +
//                           order?.created_by?.lastname}
//                       </p>
//                       {order?.validated_by && (
//                         <p className="text-xs text-gray-600">
//                           <span className="font-medium">Action By:</span>{" "}
//                           {order?.validated_by?.firstname +
//                             " " +
//                             order?.validated_by?.lastname}
//                         </p>
//                       )}
//                     </div>
//                   </div>
//                   <div className="flex gap-2">
//                     <button
//                       className="text-xs border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white py-1.5 px-3 rounded flex items-center transition-colors duration-200"
//                       onClick={() => handleViewDetails(order)}
//                       title="View Details"
//                     >
//                       <CiViewList size={14} className="mr-1" /> Details
//                     </button>
//                     <button
//                       className="text-xs border border-red-600 text-red-600 hover:bg-red-600 hover:text-white py-1.5 px-3 rounded flex items-center transition-colors duration-200 disabled:pointer-events-none disabled:text-red-300 disabled:border-red-300"
//                       onClick={() => handleDeleteOrder(order._id)}
//                       title="Delete Request"
//                       disabled={order?.status === "Approved"}
//                     >
//                       <FaTrash size={12} className="mr-1" /> Delete
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ))}

//           {(!data?.data || data?.data.length === 0) && (
//             <div className="flex justify-center items-center py-12 text-gray-500">
//               No Stock requests found
//             </div>
//           )}
//         </div>
//         <div className="flex mt-6 justify-end">
//           <Pagination
//             current={page}
//             pageSize={limit}
//             total={data?.pagination && data?.pagination?.total}
//             onChange={handleChangePage}
//             showSizeChanger={false}
//           />
//         </div>
//       </main>
//     </div>
//   );
// };

// const ApprovedOrderRequisons = () => {
//   const [view, setView] = useState(false);
//   const [order, setOrder] = useState({});
//   const [add, setAdd] = useState(false);

//   const [page, setPage] = useState(1);
//   const [limit, setLimit] = useState(25);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [sortField, setSortField] = useState("createdAt");
//   const [sortOrder, setSortOrder] = useState("desc");

//   const handleViewDetails = async (order) => {
//     setView(true);
//     setOrder(order);
//   };

//   const handleChangePage = (page: any) => {
//     setPage(page);
//   };

//   const { data } = useFetchMyStockRequestsQuery({
//     page,
//     limit,
//     searchTerm,
//     sortField,
//     sortOrder,
//     type: "Inventory",
//     scope: "",
//     status: "Approved",
//   });

//   return (
//     <div>
//       {view && <OrderDetails setOpen={setView} order={order} />}

//       <main className="bg-white p-4 shadow-sm rounded-md">
//         <div className="flex justify-between mb-4 items-center">
//           <div className="flex gap-2 items-center">
//             <span className="text-gray-700 text-sm font-medium">Show</span>
//             <select
//               name="limit"
//               id="limit"
//               value={limit}
//               onChange={(e) => setLimit(parseInt(e.target.value))}
//               className="text-sm px-3 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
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
//               name="search"
//               id="search"
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               placeholder="Search..."
//               className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
//             />
//             <AiOutlineSearch
//               size={18}
//               className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
//             />
//           </div>
//         </div>
//         <hr className="mb-4" />
//         <div className="max-h-[60vh] overflow-y-auto">
//           {data?.data?.map((order) => (
//             <div
//               key={order._id}
//               className="px-6 py-4 border-b hover:bg-gray-50 transition-colors duration-150"
//             >
//               <div className="flex justify-between items-center">
//                 {/* Left Section - Request Info */}
//                 <div className="flex gap-6 w-1/3">
//                   <div>
//                     <span
//                       className={`
//                         ${
//                           order?.status === "Approved"
//                             ? "bg-green-700"
//                             : order?.status === "Denied"
//                             ? "bg-red-600"
//                             : "bg-amber-500"
//                         }
//                         px-3 py-1 text-xs font-semibold rounded-full flex gap-1 items-center justify-center text-white`}
//                     >
//                       <FaClipboardList className="text-xs mr-1" />
//                       {order?.po_req_no}
//                     </span>
//                     <p className="text-xs text-gray-600 mt-1.5">
//                       <span className="font-medium">Priority:</span>{" "}
//                       <span
//                         className={`${
//                           order.priority === "High"
//                             ? "text-red-600 font-semibold"
//                             : ""
//                         }`}
//                       >
//                         {order.priority}
//                       </span>
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-600">
//                       <span className="font-medium">Due:</span>{" "}
//                       {formatDate2(order?.due_date)}
//                     </p>
//                     <p className="text-xs text-gray-500">
//                       <span className="font-medium">Submitted:</span>{" "}
//                       {formatDate2(order.createdAt)}
//                     </p>
//                   </div>
//                 </div>

//                 {/* Middle Section - Reason */}
//                 <div className="text-xs w-1/3 px-4">
//                   <p className="font-medium text-gray-800 mb-1">Description:</p>
//                   <p
//                     className="truncate-60 text-gray-600"
//                     title={order.description}
//                   >
//                     {order?.description}
//                   </p>
//                   {order?.status === "Denied" && (
//                     <p className="text-xs text-red-600 mt-1">
//                       <span className="font-medium">Comment:</span>{" "}
//                       {order?.comments}
//                     </p>
//                   )}
//                 </div>

//                 {/* Right Section - User Info & Actions */}
//                 <div className="flex items-center gap-4 w-1/3 justify-end">
//                   <div className="flex items-center gap-2">
//                     <FaUserCircle size={18} className="text-gray-700" />
//                     <div className="flex flex-col">
//                       <p className="text-xs text-gray-600">
//                         <span className="font-medium">Requested By:</span>{" "}
//                         {order?.created_by?.firstname +
//                           " " +
//                           order?.created_by?.lastname}
//                       </p>
//                       {order?.validated_by && (
//                         <p className="text-xs text-gray-600">
//                           <span className="font-medium">Action By:</span>{" "}
//                           {order?.validated_by?.firstname +
//                             " " +
//                             order?.validated_by?.lastname}
//                         </p>
//                       )}
//                     </div>
//                   </div>
//                   <div className="flex gap-2">
//                     <button
//                       className="text-xs border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white py-1.5 px-3 rounded flex items-center transition-colors duration-200"
//                       onClick={() => handleViewDetails(order)}
//                       title="View Details"
//                     >
//                       <CiViewList size={14} className="mr-1" /> Details
//                     </button>
//                     <button
//                       className="text-xs border border-red-600 text-red-600 hover:bg-red-600 hover:text-white py-1.5 px-3 rounded  items-center transition-colors duration-200 hidden"
//                       // onClick={() => handleDeleteOrder(order._id)}
//                       title="Delete Request"
//                     >
//                       <FaTrash size={12} className="mr-1" /> Delete
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ))}

//           {(!data?.data || data?.data.length === 0) && (
//             <div className="flex justify-center items-center py-12 text-gray-500">
//               No Stock requests found
//             </div>
//           )}
//         </div>
//         <div className="flex mt-6 justify-end">
//           <Pagination
//             current={page}
//             pageSize={limit}
//             total={data?.pagination && data?.pagination?.total}
//             onChange={handleChangePage}
//             showSizeChanger={false}
//           />
//         </div>
//       </main>
//     </div>
//   );
// };

// const PendingOrderRequisons = () => {
//   const [view, setView] = useState(false);
//   const [order, setOrder] = useState({});

//   const [page, setPage] = useState(1);
//   const [limit, setLimit] = useState(25);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [sortField, setSortField] = useState("createdAt");
//   const [sortOrder, setSortOrder] = useState("desc");

//   const handleViewDetails = async (order) => {
//     setView(true);
//     setOrder(order);
//   };

//   const handleChangePage = (page: any) => {
//     setPage(page);
//   };

//   const { data, refetch } = useFetchMyStockRequestsQuery({
//     page,
//     limit,
//     searchTerm,
//     sortField,
//     sortOrder,
//     type: "Inventory",
//     scope: "",
//     status: "Pending",
//   });

//   const [
//     deleteRequest,
//     { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
//   ] = useDeletePurchaseRequestMutation();

//   const handleDeleteOrder = async (orderId) => {
//     const result = await Swal.fire({
//       title: "Delete Purchase Request",
//       text: "Do you want to delete this purchase request?",
//       icon: "question", //warning
//       showCancelButton: true,
//       confirmButtonColor: "#d33",
//       cancelButtonColor: "#6b6a66",
//       confirmButtonText: "Yes, delete it!",
//       cancelButtonText: "Cancel",
//     });

//     if (result.isConfirmed) {
//       await deleteRequest(orderId);
//       refetch();
//     }
//   };

//   useEffect(() => {
//     if (isDeletingSuccess) {
//       const message = `${deletedData?.message}` || "Completed";
//       Swal.fire({
//         title: message,
//         icon: "success",
//         timer: 5000,
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       });
//     }
//     if (deletionError) {
//       if ("data" in deletionError) {
//         const errorData = deletionError as any;
//         Swal.fire({
//           title: "Oops...",
//           text: errorData?.data?.error || "Something went wrong!",
//           icon: "error",
//           confirmButtonColor: "#727cf5",
//           showConfirmButton: true,
//         });
//       }
//     }
//   }, [isDeletingSuccess, deletionError, deletedData]);

//   return (
//     <div>
//       {view && <OrderDetails setOpen={setView} order={order} />}
//       <main className="bg-white p-4 shadow-sm rounded-md">
//         <div className="flex justify-between mb-4 items-center">
//           <div className="flex gap-2 items-center">
//             <span className="text-gray-700 text-sm font-medium">Show</span>
//             <select
//               name="limit"
//               id="limit"
//               value={limit}
//               onChange={(e) => setLimit(parseInt(e.target.value))}
//               className="text-sm px-3 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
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
//               name="search"
//               id="search"
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               placeholder="Search..."
//               className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
//             />
//             <AiOutlineSearch
//               size={18}
//               className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
//             />
//           </div>
//         </div>
//         <hr className="mb-4" />
//         <div className="max-h-[60vh] overflow-y-auto">
//           {data?.data?.map((order) => (
//             <div
//               key={order._id}
//               className="px-6 py-4 border-b hover:bg-gray-50 transition-colors duration-150"
//             >
//               <div className="flex justify-between items-center">
//                 {/* Left Section - Request Info */}
//                 <div className="flex gap-6 w-1/3">
//                   <div>
//                     <span
//                       className={`
//                         ${
//                           order?.status === "Approved"
//                             ? "bg-green-700"
//                             : order?.status === "Denied"
//                             ? "bg-red-600"
//                             : "bg-amber-500"
//                         }
//                         px-3 py-1 text-xs font-semibold rounded-full flex gap-1 items-center justify-center text-white`}
//                     >
//                       <FaClipboardList className="text-xs mr-1" />
//                       {order?.po_req_no}
//                     </span>
//                     <p className="text-xs text-gray-600 mt-1.5">
//                       <span className="font-medium">Priority:</span>{" "}
//                       <span
//                         className={`${
//                           order.priority === "High"
//                             ? "text-red-600 font-semibold"
//                             : ""
//                         }`}
//                       >
//                         {order.priority}
//                       </span>
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-600">
//                       <span className="font-medium">Due:</span>{" "}
//                       {formatDate2(order?.due_date)}
//                     </p>
//                     <p className="text-xs text-gray-500">
//                       <span className="font-medium">Submitted:</span>{" "}
//                       {formatDate2(order.createdAt)}
//                     </p>
//                   </div>
//                 </div>

//                 {/* Middle Section - Reason */}
//                 <div className="text-xs w-1/3 px-4">
//                   <p className="font-medium text-gray-800 mb-1">Description:</p>
//                   <p
//                     className="truncate-60 text-gray-600"
//                     title={order.description}
//                   >
//                     {order?.description}
//                   </p>
//                   {order?.status === "Denied" && (
//                     <p className="text-xs text-red-600 mt-1">
//                       <span className="font-medium">Comment:</span>{" "}
//                       {order?.comments}
//                     </p>
//                   )}
//                 </div>

//                 {/* Right Section - User Info & Actions */}
//                 <div className="flex items-center gap-4 w-1/3 justify-end">
//                   <div className="flex items-center gap-2">
//                     <FaUserCircle size={18} className="text-gray-700" />
//                     <div className="flex flex-col">
//                       <p className="text-xs text-gray-600">
//                         <span className="font-medium">Requested By:</span>{" "}
//                         {order?.created_by?.firstname +
//                           " " +
//                           order?.created_by?.lastname}
//                       </p>
//                       {order?.validated_by && (
//                         <p className="text-xs text-gray-600">
//                           <span className="font-medium">Action By:</span>{" "}
//                           {order?.validated_by?.firstname +
//                             " " +
//                             order?.validated_by?.lastname}
//                         </p>
//                       )}
//                     </div>
//                   </div>
//                   <div className="flex gap-2">
//                     <button
//                       className="text-xs border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white py-1.5 px-3 rounded flex items-center transition-colors duration-200"
//                       onClick={() => handleViewDetails(order)}
//                       title="View Details"
//                     >
//                       <CiViewList size={14} className="mr-1" /> Details
//                     </button>
//                     <button
//                       className="text-xs border border-red-600 text-red-600 hover:bg-red-600 hover:text-white py-1.5 px-3 rounded flex items-center transition-colors duration-200"
//                       onClick={() => handleDeleteOrder(order._id)}
//                       title="Delete Request"
//                     >
//                       <FaTrash size={12} className="mr-1" /> Delete
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ))}

//           {(!data?.data || data?.data.length === 0) && (
//             <div className="flex justify-center items-center py-12 text-gray-500">
//               No Stock requests found
//             </div>
//           )}
//         </div>
//         <div className="flex mt-6 justify-end">
//           <Pagination
//             current={page}
//             pageSize={limit}
//             total={data?.pagination && data?.pagination?.total}
//             onChange={handleChangePage}
//             showSizeChanger={false}
//           />
//         </div>
//       </main>
//     </div>
//   );
// };

// const DeniedOrderRequisons = () => {
//   const [view, setView] = useState(false);
//   const [order, setOrder] = useState({});
//   const [add, setAdd] = useState(false);

//   const [page, setPage] = useState(1);
//   const [limit, setLimit] = useState(25);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [sortField, setSortField] = useState("createdAt");
//   const [sortOrder, setSortOrder] = useState("desc");

//   const handleViewDetails = async (order) => {
//     setView(true);
//     setOrder(order);
//   };

//   const handleChangePage = (page: any) => {
//     setPage(page);
//   };

//   const { data, refetch } = useFetchMyStockRequestsQuery({
//     page,
//     limit,
//     searchTerm,
//     sortField,
//     sortOrder,
//     type: "Inventory",
//     scope: "",
//     status: "Denied",
//   });

//   const [
//     deleteRequest,
//     { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
//   ] = useDeletePurchaseRequestMutation();

//   const handleDeleteOrder = async (orderId) => {
//     const result = await Swal.fire({
//       title: "Delete Purchase Request",
//       text: "Do you want to delete this purchase request?",
//       icon: "question", //warning
//       showCancelButton: true,
//       confirmButtonColor: "#d33",
//       cancelButtonColor: "#6b6a66",
//       confirmButtonText: "Yes, delete it!",
//       cancelButtonText: "Cancel",
//     });

//     if (result.isConfirmed) {
//       await deleteRequest(orderId);
//       refetch();
//     }
//   };

//   useEffect(() => {
//     if (isDeletingSuccess) {
//       const message = `${deletedData?.message}` || "Completed";
//       Swal.fire({
//         title: message,
//         icon: "success",
//         timer: 5000,
//         confirmButtonColor: "#727cf5",
//         showConfirmButton: true,
//       });
//     }
//     if (deletionError) {
//       if ("data" in deletionError) {
//         const errorData = deletionError as any;
//         Swal.fire({
//           title: "Oops...",
//           text: errorData?.data?.error || "Something went wrong!",
//           icon: "error",
//           confirmButtonColor: "#727cf5",
//           showConfirmButton: true,
//         });
//       }
//     }
//   }, [isDeletingSuccess, deletionError, deletedData]);

//   return (
//     <div>
//       {view && <OrderDetails setOpen={setView} order={order} />}
//       <main className="bg-white p-4 shadow-sm rounded-md">
//         <div className="flex justify-between mb-4 items-center">
//           <div className="flex gap-2 items-center">
//             <span className="text-gray-700 text-sm font-medium">Show</span>
//             <select
//               name="limit"
//               id="limit"
//               value={limit}
//               onChange={(e) => setLimit(parseInt(e.target.value))}
//               className="text-sm px-3 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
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
//               name="search"
//               id="search"
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               placeholder="Search..."
//               className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
//             />
//             <AiOutlineSearch
//               size={18}
//               className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
//             />
//           </div>
//         </div>
//         <hr className="mb-4" />
//         <div className="max-h-[60vh] overflow-y-auto">
//           {data?.data?.map((order) => (
//             <div
//               key={order._id}
//               className="px-6 py-4 border-b hover:bg-gray-50 transition-colors duration-150"
//             >
//               <div className="flex justify-between items-center">
//                 {/* Left Section - Request Info */}
//                 <div className="flex gap-6 w-1/3">
//                   <div>
//                     <span
//                       className={`
//                         ${
//                           order?.status === "Approved"
//                             ? "bg-green-700"
//                             : order?.status === "Denied"
//                             ? "bg-red-600"
//                             : "bg-amber-500"
//                         }
//                         px-3 py-1 text-xs font-semibold rounded-full flex gap-1 items-center justify-center text-white`}
//                     >
//                       <FaClipboardList className="text-xs mr-1" />
//                       {order?.po_req_no}
//                     </span>
//                     <p className="text-xs text-gray-600 mt-1.5">
//                       <span className="font-medium">Priority:</span>{" "}
//                       <span
//                         className={`${
//                           order.priority === "High"
//                             ? "text-red-600 font-semibold"
//                             : ""
//                         }`}
//                       >
//                         {order.priority}
//                       </span>
//                     </p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-600">
//                       <span className="font-medium">Due:</span>{" "}
//                       {formatDate2(order?.due_date)}
//                     </p>
//                     <p className="text-xs text-gray-500">
//                       <span className="font-medium">Submitted:</span>{" "}
//                       {formatDate2(order.createdAt)}
//                     </p>
//                   </div>
//                 </div>

//                 {/* Middle Section - Reason */}
//                 <div className="text-xs w-1/3 px-4">
//                   <p className="font-medium text-gray-800 mb-1">Description:</p>
//                   <p
//                     className="truncate-60 text-gray-600"
//                     title={order.description}
//                   >
//                     {order?.description}
//                   </p>
//                   {order?.status === "Denied" && (
//                     <p className="text-xs text-red-600 mt-1">
//                       <span className="font-medium">Comment:</span>{" "}
//                       {order?.comments}
//                     </p>
//                   )}
//                 </div>

//                 {/* Right Section - User Info & Actions */}
//                 <div className="flex items-center gap-4 w-1/3 justify-end">
//                   <div className="flex items-center gap-2">
//                     <FaUserCircle size={18} className="text-gray-700" />
//                     <div className="flex flex-col">
//                       <p className="text-xs text-gray-600">
//                         <span className="font-medium">Requested By:</span>{" "}
//                         {order?.created_by?.firstname +
//                           " " +
//                           order?.created_by?.lastname}
//                       </p>
//                       {order?.validated_by && (
//                         <p className="text-xs text-gray-600">
//                           <span className="font-medium">Action By:</span>{" "}
//                           {order?.validated_by?.firstname +
//                             " " +
//                             order?.validated_by?.lastname}
//                         </p>
//                       )}
//                     </div>
//                   </div>
//                   <div className="flex gap-2">
//                     <button
//                       className="text-xs border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white py-1.5 px-3 rounded flex items-center transition-colors duration-200"
//                       onClick={() => handleViewDetails(order)}
//                       title="View Details"
//                     >
//                       <CiViewList size={14} className="mr-1" /> Details
//                     </button>
//                     <button
//                       className="text-xs border border-red-600 text-red-600 hover:bg-red-600 hover:text-white py-1.5 px-3 rounded flex items-center transition-colors duration-200"
//                       onClick={() => handleDeleteOrder(order._id)}
//                       title="Delete Request"
//                     >
//                       <FaTrash size={12} className="mr-1" /> Delete
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ))}

//           {(!data?.data || data?.data.length === 0) && (
//             <div className="flex justify-center items-center py-12 text-gray-500">
//               No Stock requests found
//             </div>
//           )}
//         </div>
//         <div className="flex mt-6 justify-end">
//           <Pagination
//             current={page}
//             pageSize={limit}
//             total={data?.pagination && data?.pagination?.total}
//             onChange={handleChangePage}
//             showSizeChanger={false}
//           />
//         </div>
//       </main>
//     </div>
//   );
// };

// export default OrderRequistions;
