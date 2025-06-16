import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "@/styles";
import { PageTitle } from "@/utils/PageTitle";
import CreateOrderRequest from "./CreateOrderRequest";
import OrderRequistions from "./OrderRequisitions";
import PageLayout from "@/employee_portal_pages/components/layout/PageLayout";

const AllStockRequistions = () => {
  PageTitle("Requisitions | Inventory");
  const [request, setRequest] = useState(false);

  return (
     <PageLayout
         title="Stock Requests"
         description="Manage your stock requests "
       >
      {request && <CreateOrderRequest setOpen={setRequest}  />}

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
    </PageLayout>
  );
};

export default AllStockRequistions;
