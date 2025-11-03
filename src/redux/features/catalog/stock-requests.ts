import { inventorySlice } from "../api/inventorySlice";

export const requisitionsApi = inventorySlice.injectEndpoints({
  endpoints: (builder) => ({
    fetchStockRequests: builder.query({
      query: ({ page, limit, searchTerm, sortOrder, sortField, status }) => ({
        url: `/catalog/stock-requests/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    issueRequestedStockItems: builder.mutation({
      query: ({ payload, id }) => {
        return {
          url: `/catalog/stock-requests/issue/${id}`,
          method: "POST",
          body: payload,
          credentials: "include",
        };
      },
    }),

    validateStockRequest: builder.mutation({
      query: ({ id, status, approval_comment }) => ({
        url: `/catalog/stock-requests/decision/${id}`,
        method: "POST",
        body: { id, status, approval_comment },
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useFetchStockRequestsQuery,
  useIssueRequestedStockItemsMutation,
  useValidateStockRequestMutation,
} = requisitionsApi;
