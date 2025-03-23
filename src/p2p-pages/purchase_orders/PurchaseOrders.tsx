import { useState } from "react";
import { PageTitle } from "../../utils/PageTitle";
import OrdersPOs from "./OrdersPOs";
import ExpensePOs from "./ExpensePOs";

const PurchaseOrders = () => {
  PageTitle("Procurements | P2P");

  return (
    <>
      <h1 className="text-xl font-bold px-4 py-2 text-black ">
        Purchase Orders Status
      </h1>
      <br />
      <OrdersPOs />
    </>
  );
};

export default PurchaseOrders;
