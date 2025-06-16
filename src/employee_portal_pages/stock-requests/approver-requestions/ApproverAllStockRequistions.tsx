import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "@/styles";
import { PageTitle } from "@/utils/PageTitle";
import CreateOrderRequest from "../requisitions/CreateOrderRequest";
import ApproversOrderRequisitions from "./ApproverOrderRequisitions";
import PageLayout from "@/employee_portal_pages/components/layout/PageLayout";

const ApproverAllStockRequistions = () => {
  PageTitle("Requisitions | Inventory");
  const [request, setRequest] = useState(false);

  return (
   <PageLayout
           title="Stock Requests"
           description="Manage your stock requests "
         >
      {request && <CreateOrderRequest setOpen={setRequest} />}

      <div className="flex justify-end px-4">
        <button
          className={`${styles.primary_button} text-xs flex items-center`}
          onClick={() => setRequest(true)}
        >
          <LiaPlusSquareSolid size={15} />
          <span className="max-md:hidden">Request</span>
        </button>
      </div>
      <br />

      <ApproversOrderRequisitions />
    </PageLayout>
  );
};

export default ApproverAllStockRequistions;
