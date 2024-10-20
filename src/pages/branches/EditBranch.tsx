import { styles } from "../../styles";
import { toast } from "react-hot-toast";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useBranchUpdateMutation } from "../../redux/features/bank/branchApi";
import { useBankFullListQuery } from "../../redux/features/bank/bankApi";
import { useEffect } from "react";
import Swal from "sweetalert2";

const schema = Yup.object().shape({
  branch: Yup.string().required("Please enter branch name"),
  bank: Yup.string().required("Please select bank"),
});

const EditBranch = ({ setOpen, itemData, refetch }: any) => {
  const [branchUpdate, { data, isSuccess, error, isLoading }] =
    useBranchUpdateMutation();

  const { data: bankList } = useBankFullListQuery({});

  const formik = useFormik({
    initialValues: {
      branch: itemData?.name as string,
      bank: itemData?.bank_id as string,
    },
    validationSchema: schema,
    onSubmit: async ({ branch, bank }) => {
      await branchUpdate({
        idToEdit: itemData?._id,
        name: branch,
        bank_id: bank,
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
          <label htmlFor="bank" className={`${styles.label}`}>
            Bank
          </label>
          <select
            name="bank"
            id="bank"
            value={values.bank}
            onChange={handleChange}
            className={`${styles.input}`}
          >
            <option value="">------</option>
            {bankList &&
              bankList.data !== null &&
              bankList.data.map((bank: any, i: number) => (
                <option key={i} value={bank.id}>
                  {bank.name}
                </option>
              ))}
          </select>
          {errors.bank && touched.bank && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.bank}
            </span>
          )}
        </div>
        <div>
          <label htmlFor="branch" className={`${styles.label}`}>
            Branch Name
          </label>
          <input
            type="text"
            id="branch"
            value={values.branch}
            onChange={handleChange}
            className={`${styles.input}`}
            placeholder="Enter Branch Name"
          />
          {errors.branch && touched.branch && (
            <span className="text-red-500 pt-2 block fade-in">
              {errors.branch}
            </span>
          )}
        </div>
        <div className="w-full text-center mt-5 flex justify-center item-center text-[14px]">
          <button type="submit" className={`${styles.small_btn}`} disabled={isLoading}>
            {isLoading ? "Please wait" : "Submit"}
          </button>
        </div>
        <br />
      </form>
    </div>
  );
};

export default EditBranch;
