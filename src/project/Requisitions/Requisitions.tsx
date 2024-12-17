import { Pagination } from "antd";
import {
  useFetchAllRequisitionsQuery,
  useMakeRequestDecisionMutation,
  useShortageRequestDecisionMutation,
} from "../../redux/features/finance/requisitions";
import { styles } from "../../styles";
import { AiOutlineFilePdf, AiOutlineSearch } from "react-icons/ai";
import { useEffect, useState } from "react";
import { formatDate2 } from "../../utils/helperFunction";
import MakeARequest from "./MakeARequest";
import CustomModal from "../../utils/CustomModal";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { IoMdCheckmark } from "react-icons/io";
import { TiCancel } from "react-icons/ti";
import Swal from "sweetalert2";
import axios from "axios";

const Requisitions = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [add, setAdd] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const { data: requisitionsList, refetch } = useFetchAllRequisitionsQuery({
    page,
    limit,
  });

  const [
    makeDecision,
    { data: decisionData, isSuccess: decisionMade, error: decisionError },
  ] = useMakeRequestDecisionMutation();

  const [
    shortageDecision,
    { data: shortageData, isSuccess: shortageDecided, error: shortageError },
  ] = useShortageRequestDecisionMutation();

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  const handleDecisionMaking = async (validate, id) => {
    const result = await Swal.fire({
      title: "Confirm Your Decision",
      text: "Would you like to proceed with this action?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes",
      cancelButtonText: "Cancel",
      ...(validate === false && {
        input: "textarea",
        inputPlaceholder: "Enter your note here...",
        inputValidator: (value) => {
          if (!value) {
            return "Please provide a note before proceeding.";
          }
        },
      }),
    });

    if (result.isConfirmed) {
      const note = result.value || "";

      await makeDecision({
        valid: validate,
        id,
        notes: note,
      });
    }
  };

  useEffect(() => {
    if (decisionMade) {
      const message = `${decisionData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
        }
      });
    }
    if (decisionError) {
      if ("data" in decisionError) {
        const errorData = decisionError as any;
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
  }, [decisionMade, decisionError]);

  const handleShortageDecisionMaking = async (id) => {
    const result = await Swal.fire({
      title: "Confirm Your Decision",
      text: "Are you sure you want to forward this for procurement?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes",
      cancelButtonText: "Cancel",
      // ...(validate === false && {
      //   input: "textarea",
      //   inputPlaceholder: "Enter your note here...",
      //   inputValidator: (value) => {
      //     if (!value) {
      //       return "Please provide a note before proceeding.";
      //     }
      //   },
      // }),
    });

    if (result.isConfirmed) {
      const note = result.value || "";

      await shortageDecision({
        id,
      });
    }
  };

  useEffect(() => {
    if (shortageDecided) {
      const message = `${shortageData?.message}` || "Completed";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          refetch();
        }
      });
    }
    if (shortageError) {
      if ("data" in shortageError) {
        const errorData = shortageError as any;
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
  }, [shortageDecided, shortageError]);

  // const viewDocument = async (requisitionId) => {
  //   try {
  //     const response = await axios.get(
  //       `${import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE}/requisition/all-documents?requisitionId=${requisitionId}`,
  //       { withCredentials: true }
  //     );

  //     const documents = response?.data?.data;

  //     if (documents && documents.length > 0) {
  //       documents.forEach((doc) => {
  //         const { base64, mimeType } = doc;

  //         if (base64) {
  //           try {
  //             // Check if base64 includes a data URL prefix and remove it if necessary
  //             let base64Data = base64;
  //             if (base64.includes(",")) {
  //               base64Data = base64.split(",")[1];
  //             }

  //             // Sanitize base64 string by removing invalid characters
  //             const sanitizedBase64 = base64Data.replace(/[^A-Za-z0-9+/=]/g, "");

  //             // Ensure the base64 string length is a multiple of 4 (for correct padding)
  //             const paddedBase64 = sanitizedBase64.padEnd(Math.ceil(sanitizedBase64.length / 4) * 4, "=");

  //             // Convert base64 to binary data
  //             const byteCharacters = atob(paddedBase64);
  //             const byteNumbers = new Array(byteCharacters.length);
  //             for (let i = 0; i < byteCharacters.length; i++) {
  //               byteNumbers[i] = byteCharacters.charCodeAt(i);
  //             }
  //             const byteArray = new Uint8Array(byteNumbers);

  //             // Create a Blob and open the document
  //             const blob = new Blob([byteArray], { type: mimeType || "application/pdf" });
  //             const blobUrl = URL.createObjectURL(blob);

  //             window.open(
  //               blobUrl,
  //               "DocumentPopup",
  //               "width=800,height=900,scrollbars=yes,resizable=yes"
  //             );

  //             // Cleanup Blob URL
  //             setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  //           } catch (decodeError) {
  //             console.error(`Failed to process document ${doc.id}:`, decodeError);
  //             Swal.fire({
  //               title: "Invalid Document",
  //               text: `The document ${doc.id} could not be opened due to encoding issues.`,
  //               icon: "warning",
  //               confirmButtonColor: "#727cf5",
  //               showConfirmButton: true,
  //             });
  //           }
  //         } else {
  //           console.warn(`Document content for ${doc.id || "unknown"} is missing.`);
  //         }
  //       });
  //     } else {
  //       Swal.fire({
  //         title: "No Documents",
  //         text: "No documents are available for this requisition.",
  //         icon: "info",
  //         confirmButtonColor: "#727cf5",
  //         showConfirmButton: true,
  //       });
  //     }
  //   } catch (error) {
  //     Swal.fire({
  //       title: "Oops...",
  //       text: error?.response?.data?.error
  //         ? error?.response?.data?.error
  //         : "Something went wrong!",
  //       icon: "error",
  //       confirmButtonColor: "#727cf5",
  //       showConfirmButton: true,
  //     });
  //     console.error("Failed to fetch document content:", error);
  //   }
  // };

  const viewDocument = async (requisitionId) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE
        }/requisition/all-documents?requisitionId=${requisitionId}`,
        { withCredentials: true }
      );

      const documents = response?.data?.data;

      if (documents && documents.length > 0) {
        let delay = 0;

        documents.forEach((doc, index) => {
          const { base64, mimeType } = doc;

          if (base64) {
            try {
              // Check if base64 includes a data URL prefix and remove it if necessary
              let base64Data = base64;
              if (base64.includes(",")) {
                base64Data = base64.split(",")[1];
              }

              // Sanitize base64 string by removing invalid characters
              const sanitizedBase64 = base64Data.replace(
                /[^A-Za-z0-9+/=]/g,
                ""
              );

              // Ensure the base64 string length is a multiple of 4 (for correct padding)
              const paddedBase64 = sanitizedBase64.padEnd(
                Math.ceil(sanitizedBase64.length / 4) * 4,
                "="
              );

              // Convert base64 to binary data
              const byteCharacters = atob(paddedBase64);
              const byteNumbers = new Array(byteCharacters.length);
              for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
              }
              const byteArray = new Uint8Array(byteNumbers);

              // Create a Blob and open the document
              const blob = new Blob([byteArray], {
                type: mimeType || "application/pdf",
              });
              const blobUrl = URL.createObjectURL(blob);

              // Add a small delay between opening documents
              setTimeout(() => {
                window.open(
                  blobUrl,
                  "DocumentPopup" + index,
                  "width=800,height=900,scrollbars=yes,resizable=yes"
                );
                // Cleanup Blob URL
                setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
              }, delay);

              // Increment delay for the next document
              delay += 500; // 500ms delay between popups
            } catch (decodeError) {
              console.error(
                `Failed to process document ${doc.id}:`,
                decodeError
              );
              Swal.fire({
                title: "Invalid Document",
                text: `The document ${doc.id} could not be opened due to encoding issues.`,
                icon: "warning",
                confirmButtonColor: "#727cf5",
                showConfirmButton: true,
              });
            }
          } else {
            console.warn(
              `Document content for ${doc.id || "unknown"} is missing.`
            );
          }
        });
      } else {
        Swal.fire({
          title: "No Documents",
          text: "No documents are available for this requisition.",
          icon: "info",
          confirmButtonColor: "#727cf5",
          showConfirmButton: true,
        });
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
          Component={MakeARequest}
          refetch={refetch}
        />
      )}
      <section className="pt-6 px-3">
        <h3 className="text-xl font-semibold text-gray-800">Requisitions</h3>
      </section>

      <div className="bg-white mt-5 p-4">
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-1 items-center">
            <span className="max-md:hidden">Show</span>
            <select
              name="limit"
              id="limit"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className={`text-[14px] px-[1rem] py-[0.2rem] border border-gray-400 rounded-[0.25rem] shadow-md placeholder-[#8391a2] focus:ring-[0.3px] focus:ring-gray-300 focus:border-gray-500`}
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="max-md:hidden">entries</span>
          </div>
          <div className="hidden relative w-[25%] max-md:w-[55%]">
            <input
              type="text"
              name="search"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
              placeholder="Search..."
              className={`w-full text-[14px] px-[0.75rem] border border-gray-400 rounded-md shadow-md placeholder-[#8391a2] focus:ring-[0.2px] focus:ring-gray-300 focus:border-gray-400`}
            />
            <AiOutlineSearch
              size={18}
              className="absolute right-2 top-[7px]  text-gray-400"
            />
          </div>

          <button
            className={`${styles.primary_button}`}
            onClick={() => setAdd(true)}
            hidden={user.type == "CHIEF EXECUTIVE OFFICER"}
          >
            <LiaPlusSquareSolid size={18} />
            <span className="ml-2 max-md:hidden font-medium">New</span>
          </button>
        </div>
        <div className="table-wrapper max-h-[50vh] overflow-y-auto bg-white rounded-md shadow-lg border border-gray-200">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead}`}>
              <tr>
                <th className={`${styles.th}`}>No</th>
                <th className={`${styles.th}`}>Subject</th>
                <th className={`${styles.th}`}>Item Description</th>
                <th className={`${styles.th}`}>Qty</th>
                {/* <th className={`${styles.th}`}>Unit Cost (Ex)</th>
                <th className={`${styles.th}`}>Total (Ex)</th> */}
                <th className={`${styles.th}`}>Requested Date</th>
                <th className={`${styles.th}`}>Status</th>
                <th className={`${styles.th}`}>Reason</th>
                <th className={`${styles.th} text-center`}>Doc(s)</th>
                <th
                  className={`${styles.th} text-center`}
                  hidden={user.type !== "CHIEF EXECUTIVE OFFICER"}
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {requisitionsList?.data && requisitionsList?.data?.length > 0 ? (
                requisitionsList?.data?.map((item: any, i: any) => (
                  <tr
                    key={i}
                    className={`${
                      i % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-gray-100`}
                  >
                    <td className={`${styles.td}`}>
                      {(page - 1) * limit + i + 1}
                    </td>
                    <td className={`${styles.td}`}>{item?.subject}</td>
                    <td className={`${styles.td}`}>{item?.item_description}</td>
                    <td className={`${styles.td}`}>{item?.quantity}</td>
                    {/* <td className={`${styles.td}`}>
                      {formatNumber(item?.unit_cost)}
                    </td>
                    <td className={`${styles.td}`}>
                      {formatNumber(item?.total)}
                    </td> */}
                    <td className={`${styles.td}`}>
                      {formatDate2(item?.createdAt)}
                    </td>
                    <td className={`${styles.td}`}>
                      {item?.status === "Approved" ? (
                        <span className="text-green-700 font-bold">
                          Approved
                        </span>
                      ) : item?.status === "Rejected" ? (
                        <span className="text-red-700 font-bold">Rejected</span>
                      ) : item?.status === "Shortage" ? (
                        <span className="text-red-700 font-bold">Shortage</span>
                      ) : (
                        <span className="text-yellow-700 font-bold">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className={`${styles.td}`}>{item?.notes}</td>
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-[#4caf50] text-[#4caf50] hover:text-[white] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#4caf50] transition-all duration-300 cursor-pointer"
                        title="View Document"
                        onClick={() => viewDocument(item?._id)}
                      >
                        <AiOutlineFilePdf size={14} />
                      </span>
                    </span>
                    <td
                      className={`${styles.td} text-center`}
                      hidden={user.type !== "CHIEF EXECUTIVE OFFICER"}
                    >
                      <span className="flex items-center justify-center gap-4">
                        <button
                          className={`border border-green-500 text-green-500 hover:text-[#6c757d] disabled:pointer-events-none disabled:border-green-100 disabled:text-green-200 flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-green-500 transition-all duration-300 cursor-pointer`}
                          title="Approve"
                          onClick={() => handleDecisionMaking(true, item?._id)}
                          disabled={
                            item?.status == "Approved" ||
                            item?.status == "Rejected" ||
                            item?.status == "Shortage"
                          }
                        >
                          <IoMdCheckmark size={18} />
                          Approve
                        </button>
                        <button
                          className={`border border-amber-500 text-amber-500 hover:text-[#6c757d] disabled:pointer-events-none disabled:border-amber-100 disabled:text-amber-200 flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-amber-500 transition-all duration-300 cursor-pointer`}
                          title="Shortage"
                          onClick={() =>
                            handleShortageDecisionMaking(item?._id)
                          }
                          disabled={
                            item?.status == "Approved" ||
                            item?.status == "Rejected" ||
                            item?.status == "Shortage"
                          }
                        >
                          <TiCancel size={18} />
                          Shortage
                        </button>
                        <button
                          className={`border border-red-500 text-red-500 hover:text-[#6c757d] disabled:pointer-events-none disabled:border-red-100 disabled:text-red-200 flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-red-500 transition-all duration-300 cursor-pointer`}
                          title="Reject"
                          onClick={() => handleDecisionMaking(false, item?._id)}
                          disabled={
                            item?.status == "Approved" ||
                            item?.status == "Rejected" ||
                            item?.status == "Shortage"
                          }
                        >
                          <TiCancel size={18} />
                          Reject
                        </button>
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    className="text-center py-4 text-red-500 font-bold"
                    colSpan={9}
                  >
                    No data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex  mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={
              (requisitionsList?.data && requisitionsList?.data?.totalCount) ||
              1
            }
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default Requisitions;
