import { employee_portalSlice } from "../api/employee-portalSlice";

export const coaApi = employee_portalSlice.injectEndpoints({
  endpoints: (builder) => ({
    projectsList: builder.query({
      query: ({ page, limit, searchTerm, sortField, sortOrder }) => ({
        url: `/projects?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchProjectById: builder.query({
      query: ({ id }) => ({
        url: `/project/${id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    employeeBudgetEstimateFetchByProjectId: builder.query({
      query: ({ id, entity }) => ({
        url: `finance/estimates/${entity}/fetch?project_id=${id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    saveCostItemDetails: builder.mutation({
      query: ({ entity, project_id, estimate_item_id, items }) => ({
        url: `/finance/estimates/${entity}/save`,
        method: "POST",
        body: { project_id, estimate_item_id, items },
        credentials: "include",
      }),
    }),

    submitCostings: builder.mutation({
      query: ({ estimate_item_id }) => ({
        url: "/finance/estimates/send",
        method: "POST",
        body: { estimate_item_id },
        credentials: "include",
      }),
    }),

    makeDecision: builder.mutation({
      query: ({ notes, valid, estimate_item_id }) => ({
        url: "/finance/estimates/validate",
        method: "POST",
        body: { notes, valid, estimate_item_id },
        credentials: "include",
      }),
    }),

    timelineMessages: builder.query({
      query: ({ project_id, category = "inbox", page, limit }) => ({
        url: `/finance/estimates/messages/${category}?project_id=${project_id}&page=${page}&limit=${limit}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    allTimelineMessages: builder.query({
      query: ({ category = "inbox", page, limit }) => ({
        url: `/finance//estimates/messages/${category}/all?page=${page}&limit=${limit}`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useProjectsListQuery,
  useFetchProjectByIdQuery,
  useEmployeeBudgetEstimateFetchByProjectIdQuery,

  //
  useSaveCostItemDetailsMutation,
  useSubmitCostingsMutation,
  useMakeDecisionMutation,

  //timelines
  useTimelineMessagesQuery,
  useAllTimelineMessagesQuery,
} = coaApi;
