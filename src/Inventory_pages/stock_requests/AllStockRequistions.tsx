import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "@/styles";
import { PageTitle } from "@/utils/PageTitle";
import CreateOrderRequest from "../requisitions/CreateOrderRequest";
import OrderRequisitions from "./OrderRequisitions";

const AllStockRequistions = () => {
  PageTitle("Requisitions | Inventory");
  const [request, setRequest] = useState(false);

  return (
    <>
      <h1 className="text-black font-bold px-4 mt-2 text-base uppercase">
         Stock Order Requests / Logs
      </h1>
      {/* {request && <CreateOrderRequest setOpen={setRequest} />} */}

      {/* <div className="flex justify-end px-4 mt-2">
        <button
          className={`${styles.primary_button} text-xs flex items-center`}
          onClick={() => setRequest(true)}
        >
          <LiaPlusSquareSolid size={15} />
          <span className="max-md:hidden">Request</span>
        </button>
      </div> */}
      <br />

      <OrderRequisitions />
    </>
  );
};

export default AllStockRequistions;
