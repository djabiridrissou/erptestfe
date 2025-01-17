import { useParams } from "react-router-dom";
import DepartmentCodes from "./DepartmentCodes";
import ProjectCodes from "./ProjectCodes";
import NaturalAccountsCOA from "./NaturalAccountsCOA";

const segmentDisplayNames = {
  project: "Project",
  location: "location",
  fund: "Fund",
  "natural-account": "Natural Account",
  "cash-point": "Cash Point",
  "cost-center": "Cost Center",
};

const segmentParams = {
  project: "project",
  location: "location",
  fund: "fund",
  "natural-account": "naturalAccount",
  "cash-point": "cashPoint",
  "cost-center": "costCenter",
};

const GeneralCOA = () => {
  const { segment } = useParams();

  return (
    <>
      <div className="pt-4 px-2">
        <h1 className="text-lg mb-3 font-bold">
          Manage {segmentDisplayNames[segment]} Codes
        </h1>
        {/* {segment === "cost-center" && (
          <DepartmentCodes segment={segment} segmentParams={segmentParams} />
        )} */}
        {segment === "project" && (
          <ProjectCodes segment={segment} segmentParams={segmentParams} />
        )}
        {segment === "natural-account" && (
          <NaturalAccountsCOA segment={segment} segmentParams={segmentParams} />
        )}
      </div>
    </>
  );
};

export default GeneralCOA;
