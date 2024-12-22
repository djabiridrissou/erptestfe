import { FaEdit } from "react-icons/fa";
import { AiFillDelete, AiOutlineSearch } from "react-icons/ai";
import { Pagination } from "antd";
import { useEffect, useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import { useDeleteStockItemMutation } from "../../redux/features/inventory/stock";
import { formatDate2, formatDate4 } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import EditModal from "../../utils/EditModal";
import { useFetchDistributionLogQuery } from "../../redux/features/finance/issuance";
import EditStock from "../EditStock";
import CreateExpenseRequest from "./CreateExpenseRequest";
import CreateOrderRequest from "./CreateOrderRequest";
import OrderRequistions from "./OrderRequistions";
import ExpenseRequisitions from "./ExpenseRequisitions";

const AllRequistions = () => {
  PageTitle("Procurements | Project");
  const [edit, setEdit] = useState(false);
  const [stock, setStock] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedForm, setSelectedForm] = useState("");

  const [activeTab, setActiveTab] = useState<string>("orders");

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
  };

  const openForm = (type) => {
    setSelectedForm(type);
    setDropdownOpen(false);
  };

  console.log("dropdown", dropdownOpen);

  const handleEditPopUp = (bank: any) => {
    setStock(bank);
    setEdit(true);
  };

  const { data: distributionLogData, refetch } = useFetchDistributionLogQuery({
    page,
    limit,
    searchTerm,
  });

  const [
    deleteProduct,
    { data: deletedData, isSuccess: isDeletingSuccess, error: deletionError },
  ] = useDeleteStockItemMutation();

  const handleDeleteButtonClick = async (item: any) => {
    const result = await Swal.fire({
      title: "Delete Item",
      text: `Are you sure you want to delete the ${item.description} item?.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await deleteProduct({ id: item?._id });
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
      {selectedForm === "Order" && <CreateOrderRequest setOpen={openForm} />}

      {selectedForm === "Expense" && (
        <CreateExpenseRequest setOpen={openForm} />
      )}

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

      <div className="flex justify-between px-4 mt-2">
        <nav className=" shadow-sm text-black font-bold text-base">
          <div className="flex gap-4">
            <button
              className={`w-[80px] border-b-2 ${
                activeTab === "orders" ? "border-b-4 border-b-green-700" : ""
              } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
              onClick={() => handleTabClick("orders")}
            >
              Orders
            </button>
            <button
              className={`w-[80px] border-b-2 ${
                activeTab === "expenses" ? "border-b-4 border-b-green-700" : ""
              } hover:bg-gray-200 hover:font-medium transition-all duration-300`}
              onClick={() => handleTabClick("expenses")}
            >
              Expenses
            </button>
          </div>
        </nav>

        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="relative flex items-center gap-2">
            <button
              className={`${styles.primary_button} text-xs flex items-center`}
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Request</span>
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute top-full mt-1 -ml-14 left-0  bg-white border shadow-md rounded w-40 z-[1000]">
                <button
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                  onClick={() => openForm("Order")}
                >
                  Order
                </button>
                <hr />
                <button
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                  onClick={() => openForm("Expense")}
                >
                  Expense
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <br />

      {activeTab === "orders" ? <OrderRequistions /> : <ExpenseRequisitions />}
    </>
  );
};

export default AllRequistions;
