import { financeSlice } from "../api/financeSlice";

export const estimate_pricing_scheduleApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    createPricingSchedule: builder.mutation({
      query: ({ description }) => ({
        url: "/price-schedule/create",
        method: "POST",
        body: {
          description,
        },
        credentials: "include",
      }),
    }),

    pricingScheduleList: builder.query({
      query: ({ page, limit, searchTerm, sortField, sortOrder }) => ({
        url: `/price-schedule/all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    activatePricingSchedule: builder.mutation({
      query: ({ project_id, price_schedule_ids }) => ({
        url: "/project-schedule/activate-price-schedule",
        method: "POST",
        body: {
          project_id,
          price_schedule_ids,
        },
        credentials: "include",
      }),
    }),

    deactivatePricingSchedule: builder.mutation({
      query: ({ description }) => ({
        url: "/project-schedule/deactivate-price-schedule",
        method: "POST",
        body: {
          description,
        },
        credentials: "include",
      }),
    }),

    fetchActivatedPricingScheduleList: builder.query({
      query: ({ project_id }) => ({
        url: `/project-schedule/project-price-schedule?project_id=${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchActivatedPricingScheduleListByProjectId: builder.query({
      query: ({ page, limit, project_id }) => ({
        url: `/project-schedule/by-project?project_id=${project_id}&page=${page}&limit=${limit}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    estimateScheduleList: builder.query({
      query: ({ page, limit, sortField, sortOrder }) => ({
        url: `/estimate-schedule/all?page=${page}&limit=${limit}&sortField=${sortField}&sortOrder=${sortOrder}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    updateItemsForEstimateSchedule: builder.mutation({
      query: ({
        project_schedule_id,
        price_schedule_id,
        estimate_schedule_id,
        items_to_assign,
      }) => ({
        url: "/project-schedule/update-items",
        method: "POST",
        body: {
          project_schedule_id,
          price_schedule_id,
          estimate_schedule_id,
          items_to_assign,
        },
        credentials: "include",
      }),
    }),

    submitEstimatePricingSchedule: builder.mutation({
      query: ({ project_schedule_id }) => ({
        url: "/project-schedule/send",
        method: "POST",
        body: { project_schedule_id },
        credentials: "include",
      }),
    }),

    assignItemsToEstimateSchedule: builder.mutation({
      query: ({ id, items }) => ({
        url: `/estimate-schedule/assign?id=${id}`,
        method: "POST",
        body: {
          items,
        },
        credentials: "include",
      }),
    }),

    makeDecisionByMd: builder.mutation({
      query: ({ notes, valid, project_schedule_id }) => ({
        url: "/project-schedule/validate",
        method: "POST",
        body: { notes, valid, project_schedule_id },
        credentials: "include",
      }),
    }),

    mdFinalizeSchedules: builder.mutation({
      query: ({ projectScheduleId }) => ({
        url: `/budget-schedule/confirm-budget?projectScheduleId=${projectScheduleId}`,
        method: "POST",
        body: { projectScheduleId },
        credentials: "include",
      }),
    }),

    fetchFinalBudget: builder.query({
      query: ({ projectScheduleId }) => ({
        url: `/budget-schedule/one?projectScheduleId=${projectScheduleId}`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useCreatePricingScheduleMutation,
  usePricingScheduleListQuery,
  useActivatePricingScheduleMutation,
  useDeactivatePricingScheduleMutation,
  useFetchActivatedPricingScheduleListQuery,
  useFetchActivatedPricingScheduleListByProjectIdQuery,
  useEstimateScheduleListQuery,
  useAssignItemsToEstimateScheduleMutation,
  useUpdateItemsForEstimateScheduleMutation,
  useSubmitEstimatePricingScheduleMutation,
  useMakeDecisionByMdMutation,
  useMdFinalizeSchedulesMutation,
  useFetchFinalBudgetQuery,
} = estimate_pricing_scheduleApi;
