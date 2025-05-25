import { inventorySlice } from "../api/inventorySlice";

export const stockApi = inventorySlice.injectEndpoints({
  endpoints: (builder) => ({
    loadStockData: builder.mutation({
      query: ({ doc, project_id }) => {
        const formData = new FormData();
        formData.append("file", doc);
        formData.append("project_id", project_id);

        return {
          url: "/product/upload",
          method: "POST",
          body: formData,
          credentials: "include" as const,
        };
      },
    }),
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
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        project_id,
      }) => ({
        url: `/product/all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&project_id=${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchStockItem: builder.query({
      query: ({ project_id, id }) => ({
        url: `/product/one?id=${id}&project_id=${project_id}`,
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
        project_id,
      }) => ({
        url: `/product/batches?product_id=${product_id}&project_id=${project_id}&page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    transferStock: builder.mutation({
      query: ({ batches, project_id }) => {
        return {
          url: "/product/move-stock",
          method: "POST",
          body: { batches, project_id },
          credentials: "include" as const,
        };
      },
    }),

    fetchStockDashboardData: builder.query({
      query: () => ({
        url: `/product/dashboard`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchStockCategories: builder.query({
      query: ({ page, limit, searchTerm, sortOrder, sortField }) => ({
        url: `/product-category/all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    updateStockBatch: builder.mutation({
      query: ({ id, newQuantity }) => ({
        url: `/product/update-batch`,
        method: "PATCH",
        body: { id, newQuantity },
        credentials: "include",
      }),
    }),

    fetchLowStockItems: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        project_id,
      }) => ({
        url: `/product/low-stock?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&project_id=${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchZeroStockItems: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        project_id,
      }) => ({
        url: `/product/out-stock?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&project_id=${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useLoadStockDataMutation,
  useCreateStockItemMutation,
  useEditStockItemMutation,
  useFetchStockItemsQuery,
  useFetchStockItemQuery,
  useDeleteStockItemMutation,
  useFetchStockDashboardDataQuery,
  useFetchStockBatchDataQuery,
  useTransferStockMutation,
  useFetchStockCategoriesQuery,
  useUpdateStockBatchMutation,

  //
  useFetchLowStockItemsQuery,
  useFetchZeroStockItemsQuery
} = stockApi;
