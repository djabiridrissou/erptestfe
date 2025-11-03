import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
import { useEffect } from "react";
import Swal from "sweetalert2";
import { useNaturalAccountSubSubItemsQuery } from "../../redux/features/accounts/chart_of_accounts";
import { useCreateBankAccoutMutation } from "../../redux/features/finance/banks";
const { Option } = Select;
import {
  useFetchExchageRatessQuery,
  useFetchCurrenciesQuery,
} from "../../redux/features/finance/exchange_rate";

const schema = Yup.object().shape({
  account_name: Yup.string().required("Account name is required."),
  account_number: Yup.string().required("Accoount number is required."),
  coa_id: Yup.string().required("GL code of the bank a/c is required."),
  currency: Yup.string().required("Currency is required."),
});

const CreateAccount = ({ setOpen, refetch }: any) => {
  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  const { data: ratesData } = useFetchCurrenciesQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "",
    sortOrder: "",
  });

  const { data: accountSubSubItems } = useNaturalAccountSubSubItemsQuery({
    page: 1,
    limit: -1,
    searchTerm: "",
    sortField: "description",
    sortOrder: "asc",
  });

  const [createBankAccount, { data, isSuccess, isLoading, error }] =
    useCreateBankAccoutMutation();

  const formik = useFormik({
    initialValues: {
      account_name: "",
      account_number: "",
      coa_id: "",
      currency: "GHS",
    },
    validationSchema: schema,
    onSubmit: async () => {
      await createBankAccount(values);
    },
  });

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Completed";
      Swal.fire({
        title: "Created",
        text: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          setOpen(false);
          refetch();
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

  const { errors, touched, values, setValues, handleChange, handleSubmit } =
    formik;
  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center h-screen w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className="fixed top-0 right-0 h-screen 800px:w-[25%] flex flex-col justify-between bg-white  overflow-y-auto cart-pop-up">
        <div className="p-4">
          <div className="flex items-center justify-center fade-in">
            <img src="/images/jodi-logo.png" alt="" />
          </div>
          <h1 className="text-center text-xl text-[#000] font-bold my-3">
            Create Bank Account
          </h1>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="account_name" className={`${styles.label}`}>
                  Account Name <span className="text-[red]">*</span>
                </label>
                <Input
                  type="text"
                  id="account_name"
                  value={values.account_name}
                  onChange={handleChange}
                  placeholder="Ex. Jodi Construction"
                />
                {errors.account_name && touched.account_name && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.account_name}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label htmlFor="account_number" className={`${styles.label}`}>
                  Account Number <span className="text-[red]">*</span>
                </label>
                <Input
                  type="text"
                  id="account_number"
                  value={values.account_number}
                  onChange={handleChange}
                  placeholder="Ex. XXXXXXXXXX"
                />
                {errors.account_number && touched.account_number && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.account_number}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="coa_id" className={`${styles.label}`}>
                  Natural Account Code
                </label>
                <Select
                  id="coa_id"
                  showSearch
                  value={values.coa_id}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      coa_id: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select Parent Cost Code E.g Steel	"
                  optionFilterProp="children" // Enables filtering based on option text
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  {accountSubSubItems?.data &&
                    accountSubSubItems?.data.map((item: any, i: number) => (
                      <Option
                        key={i}
                        value={item?.id}
                        label={`${item.description}`}
                      >
                        {item.description}
                      </Option>
                    ))}
                </Select>
                {errors.coa_id && touched.coa_id && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.coa_id}
                  </span>
                )}
              </div>
              <div className="w-1/2">
                <label htmlFor="currency" className={`${styles.label}`}>
                  Currency
                </label>
                <Select
                  id="currency"
                  showSearch
                  value={values.currency}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      currency: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select Unit E.g GHS"
                  optionFilterProp="children"
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  {ratesData?.data &&
                    ratesData?.data.map((item: any, i: number) => (
                      <Option key={i} value={item} label={`${item} `}>
                        {item}
                      </Option>
                    ))}
                </Select>
                {errors.currency && touched.currency && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.currency}
                  </span>
                )}
              </div>{" "}
            </section>
            <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
              <button
                type="submit"
                className={`${styles.small_btn} `}
                disabled={isLoading}
              >
                {isLoading ? "Please wait" : "Submit"}
              </button>
            </div>
            <br />
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateAccount;
