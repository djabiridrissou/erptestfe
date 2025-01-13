import { financeSlice } from "../api/financeSlice";

export const requisitionsApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    createRequisitions: builder.mutation({
      query: (formData) => {
        return {
          url: "/purchase/expense/create",
          method: "POST",
          body: formData,
          credentials: "include",
        };
      },
    }),

    fetchAllRequisitions: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortField,
        sortOrder,
        project_id,
        status,
      }) => ({
        url: `/purchase/expense/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&project_id=${project_id}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    validateExpenseRequest: builder.mutation({
      query: ({ req_id, valid, comments }) => ({
        url: "purchase/expense/validate",
        method: "POST",
        body: { req_id, valid, comments },
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useCreateRequisitionsMutation,
  useFetchAllRequisitionsQuery,
  useValidateExpenseRequestMutation,
} = requisitionsApi;
