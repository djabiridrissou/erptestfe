import { styles } from "../../styles";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Input } from "antd";
import { Select } from "antd";
import { useEffect } from "react";
import { useEditSupplierMutation } from "../../redux/features/finance/suppliers";
import Swal from "sweetalert2";
const { Option } = Select;
import {
  useFetchExchageRatessQuery,
  useFetchCurrenciesQuery,
} from "../../redux/features/finance/exchange_rate";

const schema = Yup.object().shape({
  name: Yup.string().required("Supplier name is required."),
  address: Yup.string().required("Adress is required."),
  // contact_person: Yup.string().required("Item description is required."),
  // contact_phone: Yup.string().required("Item category is required."),
  services: Yup.string().required("Service(s) is required."),
  location_type: Yup.string().required("Location type is required."),
  currency: Yup.string().required("Currency is required."),
});

const EditSupplier = ({ setOpen, refetch, itemData }: any) => {
  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    // Check if the click occurred outside the Box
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

  const [updateSupplier, { data, isSuccess, isLoading, error }] =
    useEditSupplierMutation();

  const formik = useFormik({
    initialValues: {
      name: (itemData?.name as string) || "",
      address: (itemData?.name as string) || "",
      contact_person: (itemData?.contact_person as string) || "",
      contact_number: (itemData?.contact_number as string) || "",
      contact_email: (itemData?.contact_email as string) || "",
      services: (itemData?.services as string) || "",
      location_type: (itemData?.location_type as string) || "ON-SHORE",
      currency: (itemData?.currency as string) || "GHS",

      vat: (itemData?.vat as string) || "",
      tin: (itemData?.tin as string) || "",
      banking_name: (itemData?.banking_name as string) || "",
      account_number: (itemData?.account_number as string) || "",
      branch: (itemData?.branch as string) || "",
      payment_terms: (itemData?.payment_terms as string) || "",
    },
    validationSchema: schema,
    onSubmit: async () => {
      await updateSupplier({ reqBody: values, id: itemData?._id });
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
          <h1 className="text-center text-lg text-[#000] font-medium my-3">
            Edit Supplier
          </h1>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="name" className={`${styles.label}`}>
                  Supplier Name
                </label>
                <Input
                  type="text"
                  id="name"
                  value={values.name}
                  onChange={handleChange}
                  placeholder="Ex. CALCULUS SOLUTIONS LIMITED"
                />
                {errors.name && touched.name && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label htmlFor="address" className={`${styles.label}`}>
                  Address
                </label>
                <Input
                  type="text"
                  id="address"
                  value={values.address}
                  onChange={handleChange}
                  placeholder="Ex. ADENTA, ACCRA"
                />
                {errors.address && touched.address && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.address}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="contact_person" className={`${styles.label}`}>
                  Contact Person
                </label>
                <Input
                  type="text"
                  id="contact_person"
                  value={values.contact_person}
                  onChange={handleChange}
                  placeholder="Ex. JUDE ATTOH"
                />
                {errors.contact_person && touched.contact_person && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.contact_person}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label htmlFor="contact_number" className={`${styles.label}`}>
                  Part Number(s)
                </label>
                <Input
                  type="text"
                  id="contact_number"
                  value={values.contact_number}
                  onChange={handleChange}
                  placeholder="Ex. 050XXXXXXX/024XXXXXXX"
                />
                {errors.contact_number && touched.contact_number && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.contact_number}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="contact_email" className={`${styles.label}`}>
                  Contact Email
                </label>
                <Input
                  type="email"
                  id="contact_email"
                  value={values.contact_email}
                  onChange={handleChange}
                  placeholder="Ex. jodiconstruction@email.com"
                />
                {errors.contact_email && touched.contact_email && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.contact_email}
                  </span>
                )}
              </div>

              <div className="w-1/2">
                <label htmlFor="services" className={`${styles.label}`}>
                  Items/Service Supplied
                </label>
                <Input
                  type="text"
                  id="services"
                  value={values.services}
                  onChange={handleChange}
                  placeholder="Ex. STEEL & MACHINE SPARE PARTS"
                />
                {errors.services && touched.services && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.services}
                  </span>
                )}
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="location_type" className={`${styles.label}`}>
                  Locatiion Type
                </label>
                <Select
                  id="location_type"
                  showSearch
                  value={values.location_type}
                  onChange={(value) => {
                    setValues((prev) => ({
                      ...prev,
                      location_type: value,
                    }));
                  }}
                  className="w-full"
                  placeholder="Select Unit E.g Pieces"
                  optionFilterProp="children" // Enables filtering based on option text
                >
                  <Option value="" label="choose">
                    - - - -
                  </Option>
                  <Option value="ON-SHORE" label="choose">
                    ON-SHORE
                  </Option>
                  <Option value="OFF-SHORE" label="choose">
                    OFF-SHORE
                  </Option>
                </Select>
                {errors.location_type && touched.location_type && (
                  <span className="text-red-500 pt-2 block fade-in">
                    {errors.location_type}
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
                  placeholder="Select Unit E.g Pieces"
                  optionFilterProp="children" // Enables filtering based on option text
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
              </div>
            </section>
            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="vat" className={`${styles.label}`}>
                  VAT
                </label>
                <Input
                  type="text"
                  id="vat"
                  value={values.vat}
                  onChange={handleChange}
                  placeholder="Ex. 365V000116"
                />
              </div>

              <div className="w-1/2">
                <label htmlFor="tin" className={`${styles.label}`}>
                  TIN
                </label>
                <Input
                  type="text"
                  id="tin"
                  value={values.tin}
                  onChange={handleChange}
                  placeholder="Ex. C0002577771"
                />
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="banking_name" className={`${styles.label}`}>
                  Bank Name
                </label>
                <Input
                  type="text"
                  id="banking_name"
                  value={values.banking_name}
                  onChange={handleChange}
                  placeholder="Ex. ZENITH BANK GHANA LTD"
                />
              </div>

              <div className="w-1/2">
                <label htmlFor="account_number" className={`${styles.label}`}>
                  Account Number
                </label>
                <Input
                  type="text"
                  id="account_number"
                  value={values.account_number}
                  onChange={handleChange}
                  placeholder="Ex. 0006012101651"
                />
              </div>
            </section>

            <section className="flex justify-between gap-6">
              <div className="w-1/2">
                <label htmlFor="branch" className={`${styles.label}`}>
                  Branch Name
                </label>
                <Input
                  type="text"
                  id="branch"
                  value={values.branch}
                  onChange={handleChange}
                  placeholder="Ex. TARKWA"
                />
              </div>

              <div className="w-1/2">
                <label htmlFor="payment_terms" className={`${styles.label}`}>
                  Payment Terms
                </label>
                <Input
                  type="text"
                  id="payment_terms"
                  value={values.payment_terms}
                  onChange={handleChange}
                  placeholder="Ex. 30 DAYS"
                />
              </div>
            </section>
            <br />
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

export default EditSupplier;
