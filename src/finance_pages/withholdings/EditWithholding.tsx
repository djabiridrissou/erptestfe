import { styles } from "../../styles";
import { Input } from "antd";
import { Select } from "antd";
const { Option } = Select;
import { useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { useFetchCostCodesQuery } from "../../redux/features/accounts/chart_of_accounts";
import { useEditWithholdingMutation } from "../../redux/features/finance/witholdings";

const schema = Yup.object().shape({
  cc_id: Yup.string().required("Cost Code is required."),
  name: Yup.string().required("Withholding name is required"),
  rate: Yup.string().required("Withholding rate is required"),
  type: Yup.string().required("Withholding type is required"),
});

const EditWithholding = ({ setOpen, itemData, refetch }: any) => {
  const { data: costCodes } = useFetchCostCodesQuery({
    page: 1,
    limit: -1,
    sortField: "code",
    sortOrder: "asc",
    searchTerm: "",
    coa_id: "",
  });

  const [withholdingUpdate, { data, isSuccess, error, isLoading }] =
    useEditWithholdingMutation();

  const formik = useFormik({
    initialValues: {
      name: itemData?.name as string,
      rate: itemData?.rate as string,
      cc_id: itemData?.cc_id?._id as string,
      type: itemData?.flag as string,
    },
    validationSchema: schema,
    onSubmit: async ({ cc_id, name, rate, type }) => {
      await withholdingUpdate({
        id: itemData._id,
        name,
        flag: type,
        rate,
        cc_id,
      });
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Completed";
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

  const { errors, touched, values, handleChange, setValues, handleSubmit } =
    formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <h1 className="text-center text-xl text-[#000] font-extrabold my-3">
        Update Witholding/Charge
      </h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="">
          <label htmlFor="cc_id" className={`${styles.label}`}>
            Select Cost Code <span className="text-[red]">*</span>
          </label>
          <Select
            id="cc_id"
            showSearch
            value={values.cc_id}
            onChange={(value) => {
              setValues((prev) => ({
                ...prev,
                cc_id: value,
              }));
            }}
            className="w-full"
            placeholder="Select Parent Cost Code E.g Materials	"
            optionFilterProp="children"
          >
            <Option value="" label="choose">
              - - - -
            </Option>
            {costCodes?.data &&
              costCodes?.data.map((item: any, i: number) => (
                <Option key={i} value={item?._id} label={`${item.description}`}>
                  {`${item.code}. ` + item.description}
                </Option>
              ))}
          </Select>
          {errors.cc_id && touched.cc_id && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.cc_id}
            </span>
          )}
        </div>
        <div className="w-full">
          <label htmlFor="type" className={`${styles.label}`}>
            Select Witholding Type <span className="text-[red]">*</span>
          </label>
          <Select
            id="type"
            showSearch
            value={values.type}
            onChange={(value) => {
              setValues((prev) => ({
                ...prev,
                type: value,
              }));
            }}
            className="w-full"
            placeholder="Select Witholding Type"
            optionFilterProp="children"
          >
            <Option value="" label="choose">
              - - - -
            </Option>
            <Option value="GRA" label="GRA">
              Ghana Revenue Authority (GRA)
            </Option>
            <Option value="Internal" label="Internal">
              Internal
            </Option>
            <Option value="Extra" label="Extra">
              Additional Cost
            </Option>
          </Select>
          {errors.type && touched.type && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.type}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="name" className={`${styles.label}`}>
            Description
          </label>
          <Input
            type="text"
            id="name"
            value={values.name}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Ex. VAT (15%), NHIL (2.5%), VAT + NHIL (17.5%)"
          />
          {errors.name && touched.name && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.name}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="rate" className={`${styles.label}`}>
            Rate (%)
          </label>
          <input
            type="number"
            id="rate"
            value={values.rate}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Ex. 10 or 7.5"
          />
          {errors.rate && touched.rate && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.rate}
            </span>
          )}
        </div>

        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button type="submit" className={`${styles.small_btn}`}>
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
        <br />
      </form>
    </div>
  );
};

export default EditWithholding;
