import { financeSlice } from "../api/financeSlice";

export const issuancepi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    issueStockItem: builder.mutation({
      query: (reqBody) => ({
        url: "/issuance/create",
        method: "POST",
        body: reqBody,
        credentials: "include",
      }),
    }),

    editIssuedStockItem: builder.mutation({
      query: ({ reqBody, id }) => ({
        url: `/issuance/update`,
        method: "PATCH",
        body: reqBody,
        credentials: "include",
      }),
    }),

    fetchDistributionLog: builder.query({
        query: ({page, limit, searchTerm, sortOrder, sortField }) => ({
          url: `/issuance/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
          method: "GET",
          credentials: "include",
        }),
      }),

    deleteStockItem: builder.mutation({
      query: ({ id }) => ({
        url: `/product/delete?id=${id}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useIssueStockItemMutation,
  useEditIssuedStockItemMutation,
  useFetchDistributionLogQuery,
  useDeleteStockItemMutation,
} = issuancepi;
