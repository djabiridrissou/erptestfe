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

    deleteBudgetInput: builder.mutation({
      query: ({ project_id }) => ({
        url: `/budget-input/delete?project_id=${project_id}`,
        method: "DELETE",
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

    createBudgetForecast: builder.mutation({
      query: ({ project_id, from, to }) => ({
        url: "/budget-input/create-forecast",
        method: "POST",
        body: { project_id, from, to },
        credentials: "include",
      }),
    }),

    updateBudgetForecast: builder.mutation({
      query: (reqBody) => ({
        url: "/budget-input/update-forecast",
        method: "POST",
        body: reqBody,
        credentials: "include",
      }),
    }),
    completeBudgetForecast: builder.mutation({
      query: ({ project_id }) => ({
        url: "/budget-input/finalize-forecast",
        method: "POST",
        body: { project_id },
        credentials: "include",
      }),
    }),

    fetchFinalizedBudgetForecast: builder.query({
      query: ({ project_id }) => ({
        url: `/budget-input/fetch-forecast?project_id=${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchBudgetForecastTransfers: builder.query({
      query: ({ project_id }) => ({
        url: `/budget-input/fetch-actual?project_id=${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    seeAllForecastActualsBalance: builder.mutation({
      query: ({ project_id }) => ({
        url: "/budget-input/activate-actual",
        method: "POST",
        body: { project_id },
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useLoadProjectBudgetMutation,
  useDeleteBudgetInputMutation,
  useFetchBreakdownInputQuery,
  useFetchProjectBudgetQuery,
  useCreateBudgetForecastMutation,
  useUpdateBudgetForecastMutation,
  useCompleteBudgetForecastMutation,
  useFetchFinalizedBudgetForecastQuery,
  useFetchBudgetForecastTransfersQuery,
  useSeeAllForecastActualsBalanceMutation,
} = reportsApi;
