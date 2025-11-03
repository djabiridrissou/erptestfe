import { PageTitle } from "../../utils/PageTitle";
import RequestsWithoutRFQ from "./RequestsWithoutRFQ";

const RFQs = () => {
  PageTitle("RFQ | P2P");

  return (
    <>
      <h1 className="text-xl font-semibold px-4 py-2 text-black">
        RFQ Management
      </h1>

      <br />
      <RequestsWithoutRFQ />
    </>
  );
};

export default RFQs;
