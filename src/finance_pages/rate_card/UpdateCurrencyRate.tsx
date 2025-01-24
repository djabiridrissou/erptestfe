import { styles } from "../../styles";
import { Input } from "antd";
import { useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { useEditExchageRateMutation } from "../../redux/features/finance/exchange_rate";

const schema = Yup.object().shape({
  from: Yup.string().required("From currency is required"),
  to: Yup.string().required("To currency is required"),
  rate: Yup.string().required("Conversion rate is required"),
});

const UpdateCurrencyRate = ({ setOpen, itemData, refetch }: any) => {
  console.log("itemData", itemData);
  const [rateUpdate, { data, isSuccess, error, isLoading }] =
    useEditExchageRateMutation();

  console.log(itemData);

  const formik = useFormik({
    initialValues: {
      name: itemData?.name as string,
      from: itemData?.from as string,
      to: itemData?.to as string,
      rate: itemData?.rate as string,
    },
    validationSchema: schema,
    onSubmit: async ({
      name,
      from,
      to,
      rate,
    }) => {
      await rateUpdate({
        id: itemData._id,
        name,
        from,
        to,
        rate,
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

  const { errors, touched, values, handleChange, handleSubmit } = formik;

  return (
    <div className="fade-in">
      <div className="flex items-center justify-center fade-in">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="from" className={`${styles.label}`}>
            From Currency
          </label>
          <Input
            type="text"
            id="from"
            value={values.from}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter From Currency"
            disabled
          />
          {errors.from && touched.from && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.from}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="to" className={`${styles.label}`}>
            To Currency
          </label>
          <Input
            type="text"
            id="to"
            value={values.to}
            onChange={handleChange}
            className={`${styles.input}`}
            disabled
            placeholder="Enter To Currency"
          />
          {errors.to && touched.to && (
            <span className="text-red-500 pt-2 block fade-in">{errors.to}</span>
          )}
        </div>
        <div>
          <label htmlFor="rate" className={`${styles.label}`}>
            Conversion Rate
          </label>
          <input
            type="number"
            id="rate"
            value={values.rate}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Conversion Rate"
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

export default UpdateCurrencyRate;
