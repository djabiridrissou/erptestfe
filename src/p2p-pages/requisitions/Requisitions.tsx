import AllRequistions from "./AllRequistions";
import OrderRequistions from "./OrderRequistions";

const Requisitions = () => {
  return (
    <div>
      <h1 className="text-xl font-semibold px-4 py-2 text-black">
        Purchase Requests (Order) Status
      </h1>
      <br />

      <OrderRequistions />
    </div>
  );
};

export default Requisitions;
