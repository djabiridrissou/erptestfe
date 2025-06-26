import { useEffect, useState } from "react";
import Loader from "../../components/Loader";
import { useReportsDashboardDataQuery } from "../../redux/features/dashboard/dashboardApi";
import { usePayrollTestRunMutation } from "../../redux/features/reports/payrollRun";
import { PageTitle } from "../../utils/PageTitle";
import ReportOnTestRunPage from "./ReportOnTestRunPage";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import BankReportOnTestRunPage from "./BankReportOnTestRunPage";
import SsnitReport1OnTestRunPage from "./Tier1ReportOnTestRunPage";
import SsnitReport2OnTestRunPage from "./Tier2ReportOnTestRunPage";
import SsnitReport3OnTestRunPage from "./Tier3ReportOnTestRunPage";
import TaxReportOnTestRunPage from "./TaxReportOnTestRunPage";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { ChevronDown } from "lucide-react";
import { popularCurrencies } from "@/utils/generalData";



const Payroll_test_run = () => {
  PageTitle("Payroll Test Run | Payroll");

  const [selectedCurrency, setSelectedCurrency] = useState("GHS");
  const [isOpen, setIsOpen] = useState(false);

  const handleCurrencySelect = (currencyCode) => {
    setSelectedCurrency(currencyCode);
    setIsOpen(false);
  };

  const selectedCurrencyData = popularCurrencies.find(
    (curr) => curr.code === selectedCurrency
  );


  const { privileges } = useSelector((state: RootState) => state.auth);

  const hasPayrollFinalRun = privileges?.includes("PAYROLL_FINAL_RUN");

  const year = localStorage.getItem("year");
  const pay_month = localStorage.getItem("pay_month");

  const [payrollTestRun, { data, isLoading, isSuccess, error }] =
    usePayrollTestRunMutation();

  const { data: reportsData, refetch } = useReportsDashboardDataQuery({
    year,
    pay_month,
    forecast: 1,
    currency:selectedCurrencyData.code,
  });

  // console.log(reportsData);
  const handlePayrollTestRun = async (bank: any) => {
    const result = await Swal.fire({
      title: "Are you sure you want to perform the Final Run ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#0000ee",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, Run it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await payrollTestRun({
        year,
        pay_month: pay_month?.toLowerCase(),
        confirm: 1,
      });
    }
  };

  const cancelPayrollTestRun = async (bank: any) => {
    const result = await Swal.fire({
      title: "Cancel this payroll ?",
      icon: "question", //warning
      showCancelButton: true,
      confirmButtonColor: "#0000cc",
      cancelButtonColor: "#6b6a66",
      confirmButtonText: "Yes, Cancel it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      await payrollTestRun({
        year,
        pay_month: pay_month?.toLowerCase(),
        confirm: 0,
      });
    }
  };

  useEffect(() => {
    if (isSuccess) {
      const message = `${data?.message}` || "Complete!";
      Swal.fire({
        title: message,
        icon: "success",
        timer: 5000,
        confirmButtonColor: "#727cf5",
        showConfirmButton: true,
      }).then((result) => {
        if (result.isConfirmed || result.isDismissed) {
          localStorage.setItem("year", year!);
          localStorage.setItem("pay_month", pay_month!);
          // localStorage.setItem("forecast", "0");
          refetch();
          window.location.reload();
          // refetchSummaryReportData();
        }
      });
    }
    if (error) {
      if ("data" in error) {
        const errorData = error as any;
        toast.error(errorData.data.error, { duration: 5000 });
      }
    }
  }, [isSuccess, error]);

 

  if (isLoading) {
    return <Loader />;
  }
  return (
    <>
      <div className="pt-4 px-2">
        <div className="flex justify-between">
          <h1 className="text-[18px] mb-3 font-bold font-mono">Payroll Test Run</h1>

          <div className="flex gap-2 items-center">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Report Currency
            </label>
            <div className="relative">
              <button
                type="button"
                className="relative w-full bg-white border border-gray-300 rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm hover:border-gray-400 transition-colors"
                onClick={() => setIsOpen(!isOpen)}
              >
                <span className="flex items-center">
                  <span className="font-medium text-gray-900 mr-2">
                    {selectedCurrencyData?.symbol}
                  </span>
                  <span className="block truncate">
                    {selectedCurrencyData?.code} - {selectedCurrencyData?.name}
                  </span>
                </span>
                <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                  <ChevronDown
                    className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </button>

              {isOpen && (
                <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                  {popularCurrencies.map((currency) => (
                    <div
                      key={currency.code}
                      className={`cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-blue-50 ${
                        selectedCurrency === currency.code
                          ? "bg-blue-50 text-blue-900"
                          : "text-gray-900"
                      }`}
                      onClick={() => handleCurrencySelect(currency.code)}
                    >
                      <div className="flex items-center">
                        <span className="font-medium mr-2 text-gray-600">
                          {currency.symbol}
                        </span>
                        <span className="block truncate">
                          {currency.code} - {currency.name}
                        </span>
                      </div>
                      {selectedCurrency === currency.code && (
                        <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                          <svg
                            className="h-4 w-4 text-blue-600"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
      <div>
        <section className="flex justify-between gap-3 pt-5 pb-2 px-2 overflow-x-auto">
          <div className="w-[206px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
            <div className="flex flex-col">
              <span className="text-[12px] font-extrabold">Total Gross</span>
              <span>-</span>
              <span className="text-[14.4px]">
                {selectedCurrencyData.code} {reportsData?.data ? reportsData?.data?.totalGross : "0.00"}
              </span>
            </div>
          </div>
          <div className="w-[206px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
            <div className="flex flex-col">
              <span className="text-[12px] font-extrabold">Total Net</span>
              <span>-</span>
              <span className="text-[14.4px]">
              {selectedCurrencyData.code} {reportsData?.data ? reportsData?.data?.totalNet : "0.00"}
              </span>
            </div>
          </div>
          <div className="w-[206px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
            <div className="flex flex-col">
              <span
                className="text-[12px] font-bold"
                title="PAYE, bonus, overtime, and casual staff taxes"
              >
                Total Taxes
              </span>
              <span>-</span>
              <span className="text-[14.4px]">
              {selectedCurrencyData.code} {reportsData?.data ? reportsData?.data?.totalPaye : "0.00"}
              </span>
            </div>
          </div>
          <div className="w-[206px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
            <div className="flex flex-col">
              <span className="text-[12px] font-extrabold">
                Total Deductions
              </span>
              <span>-</span>
              <span className="text-[14.4px]">
              {selectedCurrencyData.code}{" "}
                {reportsData?.data
                  ? reportsData?.data?.totalDeductions
                  : "0.00"}
              </span>
            </div>
          </div>
          <div className="w-[206px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
            <div className="flex flex-col">
              <span className="text-[12px] font-extrabold">Total Tier 1</span>
              <span>-</span>
              <span className="text-[14.4px]">
              {selectedCurrencyData.code} {reportsData?.data ? reportsData?.data?.totalTier1 : "0.00"}
              </span>
            </div>
          </div>
          <div className="w-[206px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
            <div className="flex flex-col">
              <span className="text-[12px] font-extrabold">Total Tier 2</span>
              <span>-</span>
              <span className="text-[14.4px]">
              {selectedCurrencyData.code} {reportsData?.data ? reportsData?.data?.totalTier2 : "0.00"}
              </span>
            </div>
          </div>
          <div className="w-[206px] min-h-[116px] p-[24px] bg-white rounded-md shadow-sm">
            <div className="flex flex-col">
              <span className="text-[12px] font-extrabold">Total Tier 3</span>
              <span>-</span>
              <span className="text-[14.4px]">
              {selectedCurrencyData.code} {reportsData?.data ? reportsData?.data?.totalTier3 : "0.00"}
              </span>
            </div>
          </div>
        </section>

        <section className="px-2">
          <div className="bg-white py-5 px-3 flex justify-between">
            <button
              className={` border border-red-600 text-red-500 text-sm px-[14.4px] py-[7.2px] shadow-md rounded-sm focus:ring-2 focus:ring-red-600 hover:bg-red-400 hover:text-white transition-all duration-300`}
              onClick={cancelPayrollTestRun}
              // disabled={reportsData?.data?.isFinalRunExists}
              // reportsData?.data?.isFinalRunExists &&
              // "border-red-400 text-red-300 pointer-events-none"
            >
              Cancel
            </button>

            {hasPayrollFinalRun && (
              <button
                className={`${
                  reportsData?.data?.isFinalRunExists &&
                  "border-purple-400 text-purple-300 pointer-events-none"
                } border border-purple-600 text-purple-500 text-sm px-[14.4px] py-[7.2px] shadow-md rounded-sm focus:ring-2 focus:ring-purple-600 hover:bg-purple-400 hover:text-white transition-all duration-300`}
                onClick={handlePayrollTestRun}
                disabled={reportsData?.data?.isFinalRunExists}
              >
                Final Run
              </button>
            )}
          </div>
        </section>
        <br />

        <ReportOnTestRunPage  currency={selectedCurrencyData.code}/>
        <br />
        <BankReportOnTestRunPage  currency={selectedCurrencyData.code}/>
        <br />
        <SsnitReport1OnTestRunPage  currency={selectedCurrencyData.code}/>
        <br />
        <SsnitReport2OnTestRunPage currency={selectedCurrencyData.code}/>
        <br />
        <SsnitReport3OnTestRunPage  currency={selectedCurrencyData.code}/>
        <br />
        <TaxReportOnTestRunPage   currency={selectedCurrencyData.code}/>
      </div>
    </>
  );
};

PageTitle("Payroll Test Run | Payroll");

export default Payroll_test_run;
