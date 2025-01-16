import { useParams } from "react-router-dom";
import { useFetchProjectBudgetQuery } from "../../redux/features/finance/budget";
import ForecastPreparation from "./ForecastPreparation";
import FinalizedForecasts from "./FinalizedForecasts";
import Loader from "../../components/Loader";

const ForecastAndActual = () => {
  const { id: project_id } = useParams();
  const { data, isLoading } = useFetchProjectBudgetQuery({ project_id });

  // if (isLoading) {
  //   return <Loader />;
  // }

  return (
    <div>
      <div hidden={!data?.isFinalized}>
        <FinalizedForecasts />
      </div>

      <div hidden={data?.isFinalized}>
        <ForecastPreparation />
      </div>
    </div>
  );
};

export default ForecastAndActual;
