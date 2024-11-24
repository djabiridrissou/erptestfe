import { useEffect, useState } from "react";
import { PageTitle } from "../utils/PageTitle";
import { AiFillDelete, AiOutlineFilePdf } from "react-icons/ai";
import { styles } from "../styles";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { capitalizeFirstLetter, formatDate2 } from "../utils/helperFunction";
import { Select } from "antd";
import {
  useAppendDocumentToProjectMutation,
  useFetchProjectDocumentsQuery,
} from "../redux/features/finance/projects";
import { useFormik } from "formik";
import * as Yup from "yup";

import CustomModal from "../utils/CustomModal";
import Swal from "sweetalert2";
import { useParams } from "react-router-dom";
import axios from "axios";

interface IDocumentData {
  _id: string;
  name: string;
  type: string;
  path: string;
  createdAt: string;
}

const Documents = () => {
  PageTitle("Projects Documents");
  const [add, setAdd] = useState(false);
  const [doc, setDoc] = useState("");

  const { id: project_id } = useParams();

  const { data, refetch } = useFetchProjectDocumentsQuery({ project_id });

  const viewDocument = async (item) => {
    const document_id = item?.id;

    try {
      // Fetch document content in base64 format
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
        }/project/files/content`,
        {
          params: {
            project_id,
            document_id,
          },
          withCredentials: true,
        }
      );

      const mimetype = response?.data?.data?.mimetype;

      const fileBase64 = response?.data?.data?.content;

      if (fileBase64) {
        // Convert base64 string to binary data
        const byteCharacters = atob(fileBase64.split(",")[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);

        // Create a Blob from the binary data
        const blob = new Blob([byteArray], {
          type: mimetype || "application/pdf",
        });

        // Create a URL for the Blob and open it in a new tab
        const blobUrl = URL.createObjectURL(blob);
        window.open(
          blobUrl,
          "DocumentPopup",
          "width=800,height=900,scrollbars=yes,resizable=yes"
        );
      } else {
        alert("Document content not available");
      }
    } catch (error) {
      Swal.fire({
        title: "Oops...",
        text: error?.response?.data?.error
          ? error?.response?.data?.error
          : "Something went wrong!",
        icon: "error",
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      });
      console.error("Failed to fetch document content:", error);
    }
  };

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={UploadDocument}
          refetch={refetch}
        />
      )}

      <div className="pt-4 px-2">
        <h1 className="text-lg mb-3 font-bold">Project Documents</h1>
        <div className="bg-white p-4">
          <div className="flex justify-between mb-2">
            <div className="flex gap-2 items-center"></div>
            <button
              className={`${styles.primary_button}`}
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={18} />
              <span className="ml-2 max-md:hidden font-medium">
                New Document
              </span>
            </button>
          </div>

          <div className="table-wrapper max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
            <table className={`${styles.table}`}>
              <thead className={`${styles.thead}`}>
                <tr className="">
                  <th className={`${styles.th}`}>No</th>
                  <th className={`${styles.wide_tb_th}`}>Title</th>

                  <th className={`${styles.wide_tb_th}`}>Document Type</th>

                  <th className={`${styles.wide_tb_th}`}>Created At</th>

                  <th className={`${styles.th} text-center`}>Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {data && data?.data?.length > 0 ? (
                  data?.data?.map((item: IDocumentData, index: any) => (
                    <tr
                      key={index}
                      className={`${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-gray-100 cursor-pointer`}
                    >
                      <td className={`${styles.td}`}>{index + 1}</td>

                      <td className={`${styles.td} `}>
                        {capitalizeFirstLetter(item?.name)}
                      </td>
                      <td className={`${styles.td}`}>
                        {capitalizeFirstLetter(item.type)}
                      </td>
                      <td className={`${styles.td}`}>
                        {formatDate2(item?.createdAt)}
                      </td>
                      <td className={`${styles.td}`}>
                        <span className="flex items-center justify-center gap-4">
                          <span
                            className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                            title="View Document"
                            onClick={() => viewDocument(item)}
                          >
                            <AiOutlineFilePdf size={14} />
                          </span>
                          {/* <span
                            className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                            title="Delete"
                            // onClick={() => handleDelete(item?._id)}
                          >
                            <AiFillDelete size={14} />
                          </span> */}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="border-y text-center py-2" colSpan={12}>
                      <span className="text-red-500 font-bold">No data</span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

const schema = Yup.object().shape({
  type: Yup.string().required("Document type is required."),
  doc: Yup.mixed()
    .required("Please select a file")
    .test(
      "fileFormat",
      "Unsupported file format. Please select a .pdf, .jpg, or .png file",
      (value: any) => {
        if (!value) return true;
        return (
          value &&
          [
            "application/pdf", // .pdf
            "image/jpeg", // .jpg
            "image/png", // .png
          ].includes(value.type)
        );
      }
    ),
});

const UploadDocument = ({ setOpen, refetch }) => {
  const [sendDocument, { data, isSuccess, isLoading, error }] =
    useAppendDocumentToProjectMutation();

  const { id: project_id } = useParams();
  const formik = useFormik({
    initialValues: { doc: null, type: "", project_id },
    validationSchema: schema,
    onSubmit: async (values) => {
      try {
        await sendDocument(values);
        console.log("Form submitted successfully");
      } catch (error) {
        console.error("Error submitting the form:", error);
      }
    },
  });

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

  const { errors, touched, setFieldValue, values, handleSubmit } = formik;

  return (
    <>
      <div className="fade-in">
        <div className="flex items-center justify-center fade-in">
          <img src="/images/jodi-logo.png" alt="" />
        </div>
        <h1 className="text-center text-lg text-[#000] font-medium my-3">
          Upload Document
        </h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="doc" className={`${styles.label}`}>
              Select Document Type
            </label>
            <Select
              showSearch
              value={values.type}
              id="type"
              placeholder="Select Document Type"
              onChange={(value) => formik.setFieldValue("type", value)}
              style={{ width: "100%" }}
              optionFilterProp="children" // Enables filtering based on option text
            >
              <Select.Option value="Procurement Plan">
                Procurement Plan
              </Select.Option>
              <Select.Option value="Vendor Contract">
                Vendor Contract
              </Select.Option>
              <Select.Option value="Customer Contract">
                Customer Contract
              </Select.Option>
              <Select.Option value="Vendor Circular">
                Vendor Circular
              </Select.Option>
              <Select.Option value="Customer Circular">
                Customer Circular
              </Select.Option>
              <Select.Option value="Internal Circular">
                Internal Circular
              </Select.Option>
            </Select>
          </div>
          <br />
          <div>
            <label htmlFor="doc" className={`${styles.label}`}>
              Select PDF or IMAGE
            </label>
            <input
              type="file"
              id="doc"
              name={values.type}
              onChange={(event: any) => {
                setFieldValue("doc", event.currentTarget.files[0]);
              }}
              accept=".pdf, .jpg, .jpeg, .png"
              className={`w-full text-[14px] bg-transparent border rounded  text-[#6c757d] px-2 py-[6px] outline-none mt-[4px]`}
            />
            {errors.doc && touched.doc && (
              <span className="text-red-500 pt-2 block fade-in">
                {errors.doc as string}
              </span>
            )}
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

          <br />
        </form>
      </div>
    </>
  );
};

export default Documents;
