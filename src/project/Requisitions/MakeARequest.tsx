import { useCreateRequisitionsMutation } from "../../redux/features/finance/requisitions";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  useFetchActivatedPricingScheduleListByProjectIdQuery,
  useFetchFinalBudgetQuery,
} from "../../redux/features/finance/pricing_estimate_schedule";
import { useParams } from "react-router-dom";
import { Input, Select } from "antd";
const { Option } = Select;
import { styles } from "../../styles";
import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";

const MakeARequest = ({ setOpen, refetch }: any) => {
  const { id: project_id } = useParams();

  const { data: activatedPricingScheduleByProject } =
    useFetchActivatedPricingScheduleListByProjectIdQuery({ project_id });

  const { data: finalBudgetSchedules } = useFetchFinalBudgetQuery({
    projectScheduleId: activatedPricingScheduleByProject?.data?._id,
  });

  return (
    <>
      <EstimateForm
        finalBudgetSchedules={finalBudgetSchedules}
        setOpen={setOpen}
        refetch={refetch}
      />
    </>
  );
};

const schema = Yup.object().shape({
  subject: Yup.string().required("Subject is required."),
});

const EstimateForm = ({ finalBudgetSchedules, setOpen, refetch }) => {
  const [selectedEstimate, setSelectedEstimate] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<FileList | any>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [createRequest, { data, isSuccess, isLoading, error }] =
    useCreateRequisitionsMutation();

  const formik = useFormik({
    initialValues: {
      item_id: selectedItem || "",
      estimate_schedule_id: selectedEstimate?._id || "",
      subject: "",
    },
    validationSchema: schema,
    onSubmit: async ({ subject }) => {
      try {
        const filesArray = Array.from(selectedFiles || []);

        await createRequest({
          subject,
          quantity,
          item_id: selectedItem?._id,
          estimate_schedule_id: selectedEstimate?._id,
          budget_schedule_id: finalBudgetSchedules?.data?._id,
          files: filesArray,
        });
      } catch (error) {
        console.error("Error submitting the form:", error);
      }
    },
  });

  const clearFileInput = () => {
    setSelectedFiles(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleEstimateChange = (estimateId) => {
    const estimate = finalBudgetSchedules?.data?.estimates.find(
      (item) => item._id === estimateId
    );

    setSelectedEstimate(estimate || null);
    setSelectedItem(null);
    setQuantity("");
  };

  const handleItemChange = (itemId) => {
    const item = selectedEstimate?.items.find((item) => item._id === itemId);
    setSelectedItem(item || null);
    setQuantity("");
  };

  const handleQuantityChange = (value) => {
    if (selectedItem) {
      setQuantity(value);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedFiles(event.target.files);
  };

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Data Import Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
          setOpen(false);
        }
      });
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
        Swal.fire({
          title: "Oops...",
          text: errorData?.data?.error || "Something went wrong!",
          icon: "error",
          // timer: 5000,
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
      }
    }
  }, [isSuccess, error]);

  const { setFieldValue, values, handleSubmit } = formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="subject" className={`${styles.label}`}>
            Subject
          </label>
          <Input
            id="subject"
            value={values.subject}
            onChange={(e) => setFieldValue("subject", e.target.value)}
            className={styles.form_input}
            placeholder="Enter Subject"
          />
        </div>

        <div>
          <label htmlFor="estimate_schedule_id">Select Estimate Schedule</label>
          <Select
            showSearch
            value={selectedEstimate?._id || ""}
            id="estimate_schedule_id"
            placeholder="Select Estimate Schedule"
            onChange={handleEstimateChange}
            style={{ width: "100%" }}
            optionFilterProp="children"
          >
            <Option value="">- - - - -</Option>
            {finalBudgetSchedules?.data?.estimates?.map(
              (item, i) =>
                item.estimate_total > 0 && (
                  <Option
                    key={i}
                    value={item._id}
                    label={item.estimate_schedule_description}
                    title={item.estimate_schedule_description}
                  >
                    {item.estimate_schedule_description}
                  </Option>
                )
            )}
          </Select>
        </div>

        {selectedEstimate && selectedEstimate.items.length > 0 && (
          <div>
            <label htmlFor="estimate_item_id">Select Estimate Item</label>
            <Select
              showSearch
              value={selectedItem?._id || ""}
              id="estimate_item_id"
              placeholder="Select Estimate Item"
              onChange={handleItemChange}
              style={{ width: "100%" }}
              optionFilterProp="children"
            >
              <Option value="">- - - - -</Option>
              {selectedEstimate.items.map((item) => (
                <Option
                  key={item._id}
                  value={item._id}
                  label={item.item_description}
                  title={item.item_description}
                >
                  {item.item_description}
                </Option>
              ))}
            </Select>
          </div>
        )}

        {selectedItem && (
          <div>
            <label htmlFor="quantity">Enter Quantity</label>
            <Input
              type="number"
              id="quantity"
              placeholder={`Ex: 9`}
              value={quantity}
              onChange={(e) => handleQuantityChange(Number(e.target.value))}
              min={0}
              // max={4}
            />
            {/* {quantity > selectedItem.item_actual_quantity && (
              <p style={{ color: "red" }}>
                Quantity cannot exceed {selectedItem.item_actual_quantity}.
              </p>
            )} */}
          </div>
        )}

        <div className="w-full">
          <input
            type="file"
            id="fileInput"
            name="file"
            accept=".pdf, .jpg, .jpeg, .png"
            multiple
            // required
            ref={fileInputRef}
            onChange={handleFileChange}
            className="appearance-none mt-1 p-1.5 border text-xs text-[#012970] transition-all duration-500 w-full hover:border-blue-500 focus:border-blue-500 rounded-md"
          />
        </div>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button
            type="submit"
            className={`${styles.small_btn} `}
            disabled={isLoading}
          >
            {isLoading ? "Submitting" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MakeARequest;
