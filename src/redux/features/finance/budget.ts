import { financeSlice } from "../api/financeSlice";

export const reportsApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    fetchBreakdownInput: builder.query({
      query: ({ project_id }) => ({
        url: `/budget-input/?project_id=${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchBreakdown: builder.query({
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
  useFetchBreakdownInputQuery,
  useFetchSummaryCCQuery,
} = reportsApi;
