import { Pagination } from "antd";
import {
  useFetchAllRequisitionsQuery,
  useMakeRequestDecisionMutation,
} from "../../redux/features/finance/requisitions";
import { styles } from "../../styles";
import { AiOutlineSearch } from "react-icons/ai";
import { useEffect, useState } from "react";
import { formatDate2 } from "../../utils/helperFunction";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { IoMdCheckmark } from "react-icons/io";
import { TiCancel } from "react-icons/ti";
import Swal from "sweetalert2";

const RFQ = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useSelector((state: RootState) => state.auth) as any;

  const { data: requisitionsList, refetch } = useFetchAllRequisitionsQuery({
    page,
    limit,
  });

  const [
    makeDecision,
    { data: decisionData, isSuccess: decisionMade, error: decisionError },
  ] = useMakeRequestDecisionMutation();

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

      await makeDecision({
        valid: validate,
        id,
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

  return (
    <>
      <section className="pt-6 px-3">
        <h3 className="text-xl font-semibold text-gray-800">
          Request for Quotes
        </h3>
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
        </div>
        <div className="table-wrapper max-h-[50vh] overflow-y-auto bg-white rounded-md shadow-lg border border-gray-200">
          <table className={`${styles.table}`}>
            <thead className={`${styles.thead}`}>
              <tr>
                <th className={`${styles.th}`}>No</th>
                <th className={`${styles.th}`}>Subject</th>
                <th className={`${styles.th}`}>Item Description</th>
                <th className={`${styles.th}`}>Qty</th>

                <th className={`${styles.th}`}>Requested Date</th>
                <th className={`${styles.th} hidden`}>Status</th>
                <th
                  className={`${styles.th} text-center hidden`}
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
                    hidden={
                      item?.status == "Approved" ||
                      item?.status == "Rejected" ||
                      item?.status == "Sent"
                    }
                  >
                    <td className={`${styles.td}`}>
                      {(page - 1) * limit + i + 1}
                    </td>
                    <td className={`${styles.td}`}>{item?.subject}</td>
                    <td className={`${styles.td}`}>{item?.item_description}</td>
                    <td className={`${styles.td}`}>{item?.quantity}</td>
                    <td className={`${styles.td}`}>
                      {formatDate2(item?.createdAt)}
                    </td>
                    <td className={`${styles.td} hidden`}>
                      {item?.status === "Approved" ? (
                        <span className="text-green-700 font-bold">
                          Approved
                        </span>
                      ) : item?.status === "Rejected" ? (
                        <span className="text-red-700 font-bold">Rejected</span>
                      ) : (
                        <span className="text-yellow-700 font-bold">
                          Pending
                        </span>
                      )}
                    </td>
                    <td
                      className={`${styles.td} text-center hidden`}
                      hidden={user.type !== "CHIEF EXECUTIVE OFFICER"}
                    >
                      <span className="flex items-center justify-center gap-4">
                        <button
                          className={`border border-green-500 text-green-500 hover:text-[#6c757d] disabled:pointer-events-none disabled:border-green-100 disabled:text-green-200 flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-green-500 transition-all duration-300 cursor-pointer`}
                          title="Approve"
                          onClick={() => handleDecisionMaking(true, item?._id)}
                          disabled={
                            item?.status == "Approved" ||
                            item?.status == "Rejected"
                          }
                        >
                          <IoMdCheckmark size={18} />
                          Approve
                        </button>
                        <button
                          className={`border border-amber-500 text-amber-500 hover:text-[#6c757d] disabled:pointer-events-none disabled:border-amber-100 disabled:text-amber-200 flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-amber-500 transition-all duration-300 cursor-pointer`}
                          title="Shortage"
                          onClick={() => handleDecisionMaking(false, item?._id)}
                          disabled={
                            item?.status == "Approved" ||
                            item?.status == "Rejected"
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
                            item?.status == "Rejected"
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

export default RFQ;
