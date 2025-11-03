import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../../styles";
import { PageTitle } from "../../utils/PageTitle";
import CreateExpenseRequest from "./CreateExpenseRequest";
import CreateOrderRequest from "./CreateOrderRequest";
import OrderRequistions from "./OrderRequistions";
import ExpenseRequisitions from "./ExpenseRequisitions";

const AllRequistions = () => {
  PageTitle("Requisitions | Inventory");

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [request, setRequest] = useState(false);

  return (
    <>
      {request && <CreateOrderRequest setOpen={setRequest} />}

      <div className="flex justify-end px-4 mt-2">
        <button
          className={`${styles.primary_button} text-xs flex items-center`}
          onClick={() => setRequest(true)}
        >
          <LiaPlusSquareSolid size={15} />
          <span className="max-md:hidden">Request</span>
        </button>
      </div>
      <br />

      <OrderRequistions />
    </>
  );
};

export default AllRequistions;
