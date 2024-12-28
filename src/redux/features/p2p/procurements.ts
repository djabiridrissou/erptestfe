import { inventorySlice } from "../api/inventorySlice";

export const procumentApi = inventorySlice.injectEndpoints({
  endpoints: (builder) => ({
    createPO: builder.mutation({
      query: (reqBody) => ({
        url: "/catalog/purchase/create-po",
        method: "POST",
        body: reqBody,
        credentials: "include",
      }),
    }),

    fetchPurchaseRequestsWithoutPOs: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        scope,
        type,
        status,
      }) => ({
        url: `catalog/purchase/request/fetch-all-without-po?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&scope=${scope}&type=${type}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchPurchaseOrders: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        scope,
        type,
        status,
      }) => ({
        url: `catalog/purchase/order/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&scope=${scope}&type=${type}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchPRDashboardData: builder.query({
      query: () => ({
        url: `catalog/purchase/request/dashboard`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchPODashboardData: builder.query({
      query: () => ({
        url: `catalog/purchase/order/dashboard`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useCreatePOMutation,
  useFetchPurchaseRequestsWithoutPOsQuery,
  useFetchPurchaseOrdersQuery,
  useFetchPRDashboardDataQuery,
  useFetchPODashboardDataQuery,
} = procumentApi;
