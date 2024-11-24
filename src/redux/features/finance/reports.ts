import { financeSlice } from "../api/financeSlice";

export const reportsApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    fetchSummaryBreakdown: builder.query({
      query: ({ projectScheduleId }) => ({
        url: `/project-schedule/summarybreakdown-data?projectScheduleId=${projectScheduleId}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchSummarySheet: builder.query({
      query: ({ projectScheduleId }) => ({
        url: `/project-schedule//summarysheet-data?projectScheduleId=${projectScheduleId}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchSummaryCC: builder.query({
      query: ({ projectScheduleId }) => ({
        url: `/project-schedule/summarycc-data?projectScheduleId=${projectScheduleId}`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useFetchSummaryBreakdownQuery,
  useFetchSummarySheetQuery,
  useFetchSummaryCCQuery,
} = reportsApi;
