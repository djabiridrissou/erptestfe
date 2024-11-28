import { financeSlice } from "../api/financeSlice";

export const reportsApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    loadProjectBudget: builder.mutation({
      query: (formData) => ({
        url: "/budget-input/upload",
        method: "POST",
        body: formData,
        credentials: "include",
      }),
    }),
    fetchBreakdownInput: builder.query({
      query: ({ project_id }) => ({
        url: `/budget-input/fetch?project_id=${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchProjectBudget: builder.query({
      query: ({ project_id }) => ({
        url: `/budget-input/budget-breakdown?project_id=${project_id}`,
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
  useLoadProjectBudgetMutation,
  useFetchBreakdownInputQuery,
  useFetchProjectBudgetQuery,
  useFetchSummaryCCQuery,
} = reportsApi;
