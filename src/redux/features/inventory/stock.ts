import { inventorySlice } from "../api/inventorySlice";

export const stockApi = inventorySlice.injectEndpoints({
  endpoints: (builder) => ({
    createStockItem: builder.mutation({
      query: (reqBody) => ({
        url: "/product/create",
        method: "POST",
        body: reqBody,
        credentials: "include",
      }),
    }),

    editStockItem: builder.mutation({
      query: ({ reqBody, id }) => ({
        url: `/product/update?productId=${id}`,
        method: "PATCH",
        body: reqBody,
        credentials: "include",
      }),
    }),

    fetchStockItems: builder.query({
      query: ({ page, limit, searchTerm, sortOrder, sortField,project_id }) => ({
        url: `/product/all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&project_id=${project_id}`,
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

    fetchStockBatchData: builder.query({
      query: ({
        product_id,
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
      }) => ({
        url: `/product/batches?product_id=${product_id}&page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchStockDashboardData: builder.query({
      query: () => ({
        url: `/product/dashboard`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useCreateStockItemMutation,
  useEditStockItemMutation,
  useFetchStockItemsQuery,
  useDeleteStockItemMutation,
  useFetchStockDashboardDataQuery,
  useFetchStockBatchDataQuery,
} = stockApi;
