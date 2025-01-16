import { financeSlice } from "../api/financeSlice";

export const financeApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    createProject: builder.mutation({
      query: ({
        description,
        customer_name,
        expected_start,
        expected_closure,
      }) => ({
        url: "/project",
        method: "POST",
        body: {
          description,
          customer_name,
          expected_start,
          expected_closure,
        },
        credentials: "include",
      }),
    }),

    editProject: builder.mutation({
      query: ({
        project_id,
        description,
        customer_name,
        expected_start,
        expected_closure,
      }) => ({
        url: `project/${project_id}`,
        method: "PATCH",
        body: {
          description,
          customer_name,
          expected_start,
          expected_closure,
        },
        credentials: "include",
      }),
    }),

    deleteProject: builder.mutation({
      query: ({ project_id }) => ({
        url: `/project?project_id=${project_id}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),

    appendDocumentToProject: builder.mutation({
      query: ({ project_id, doc, type }) => {
        const formData = new FormData();
        // Append data to FormData
        if (doc) {
          formData.append(`${type}`, doc);
        }
        return {
          url: `project/${project_id}`,
          method: "PATCH",
          body: formData,
          credentials: "include",
        };
      },
    }),

    fetchProjectDocuments: builder.query({
      query: ({ project_id }) => ({
        url: `/project/documents/${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    projectsList: builder.query({
      query: ({ page, limit, searchTerm, sortField, sortOrder }) => ({
        url: `/project?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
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

    createBudgetEstimate: builder.mutation({
      query: ({ project_id, budget_ceiling, notes, submit_by }) => ({
        url: "/estimate-budget/estimates",
        method: "POST",
        body: {
          project_id,
          budget_ceiling,
          notes,
          submit_by,
        },
        credentials: "include",
      }),
    }),

    updateBudgetEstimate: builder.mutation({
      query: ({ id, budget_ceiling, notes, submit_by }) => ({
        url: `/estimate-budget/estimates/${id}`,
        method: "PATCH",
        body: { budget_ceiling, notes, submit_by },
        credentials: "include",
      }),
    }),

    estimateBudgetList: builder.query<any, {}>({
      query: () => ({
        url: `/estimate-budget`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchBudgetEstimateByProjectId: builder.query({
      query: ({ id }) => ({
        url: `/estimate-budget/estimates/projects?id=${id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    createEstimateCostingItem: builder.mutation({
      query: ({ title, estimate_id }) => ({
        url: "/estimate-budget/estimates/item",
        method: "POST",
        body: {
          title,
          estimate_id,
        },
        credentials: "include",
      }),
    }),

    deleteEstimateCostingItem: builder.mutation({
      query: ({ title, estimate_id }) => ({
        url: "/estimate-budget/title/delete",
        method: "DELETE",
        body: {
          title,
          estimate_id,
        },
        credentials: "include",
      }),
    }),

    updateEstimateCostingItems: builder.mutation({
      query: ({
        description,
        account_sub_sub_item_id,
        quantity,
        unit_cost,
        head_id,
      }) => ({
        url: "/project",
        method: "POST",
        body: {
          description,
          account_sub_sub_item_id,
          quantity,
          unit_cost,
          head_id,
        },
        credentials: "include",
      }),
    }),

    publishEstimateCostingItems: builder.mutation({
      query: ({ estimate_id }) => ({
        url: "/estimate-budget/estimate/publish",
        method: "POST",
        body: {
          estimate_id,
        },
        credentials: "include",
      }),
    }),

    allBudgetEstimateFetchByProjectId: builder.query({
      query: ({ id }) => ({
        url: `estimate-budget/estimates/items/fetch?project_id=${id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    saveCostItemDetails: builder.mutation({
      query: ({ project_id, estimate_item_id, items }) => ({
        url: `/estimate-budget/estimates/save`,
        method: "POST",
        body: { project_id, estimate_item_id, items },
        credentials: "include",
      }),
    }),

    submitCostings: builder.mutation({
      query: ({ estimate_item_id }) => ({
        url: "/estimate-budget/estimates/send",
        method: "POST",
        body: { estimate_item_id },
        credentials: "include",
      }),
    }),

    makeDecision: builder.mutation({
      query: ({ notes, valid, estimate_item_id }) => ({
        url: "/estimate-budget/estimates/validate",
        method: "POST",
        body: { notes, valid, estimate_item_id },
        credentials: "include",
      }),
    }),

    mdDetailedDraftBudgetFetchByProjectId: builder.query({
      query: ({ id }) => ({
        url: `estimate-budget/estimates/draft?project_id=${id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    mdFinalizedBudget: builder.mutation({
      query: ({ estimate_id }) => ({
        url: "/budget/run",
        method: "POST",
        body: { estimate_id },
        credentials: "include",
      }),
    }),

    mdFinalBudgetFetchByEstimateId: builder.query({
      query: ({ estimate_id }) => ({
        url: `budget?estimate_id=${estimate_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    //timeline messages
    timelineMessages: builder.query({
      query: ({ project_id, category = "inbox", page, limit }) => ({
        url: `/estimate-budget/estimates/messages/${category}?project_id=${project_id}&page=${page}&limit=${limit}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    allTimelineMessages: builder.query({
      query: ({ category = "inbox", page, limit }) => ({
        url: `/estimate-budget/estimates/messages/${category}/all?page=${page}&limit=${limit}`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useCreateProjectMutation,
  useEditProjectMutation,
  useDeleteProjectMutation,
  useAppendDocumentToProjectMutation,
  useProjectsListQuery,
  useFetchProjectByIdQuery,
  useFetchProjectDocumentsQuery,
  useEstimateBudgetListQuery,

  //
  useCreateBudgetEstimateMutation,
  useDeleteEstimateCostingItemMutation,
  useUpdateBudgetEstimateMutation,
  useFetchBudgetEstimateByProjectIdQuery,
  useCreateEstimateCostingItemMutation,
  usePublishEstimateCostingItemsMutation,
  useAllBudgetEstimateFetchByProjectIdQuery,
  useSaveCostItemDetailsMutation,
  useSubmitCostingsMutation,
  useMakeDecisionMutation,

  //
  useMdDetailedDraftBudgetFetchByProjectIdQuery,
  useMdFinalBudgetFetchByEstimateIdQuery,
  useMdFinalizedBudgetMutation,

  //timeline messages
  useTimelineMessagesQuery,
  useAllTimelineMessagesQuery,
} = financeApi;
