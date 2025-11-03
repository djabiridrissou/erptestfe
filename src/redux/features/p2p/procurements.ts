import { inventorySlice } from "../api/inventorySlice";

export const procumentApi = inventorySlice.injectEndpoints({
  endpoints: (builder) => ({
    fetchPurchaseRequestsWithoutRFQs: builder.query({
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
        url: `catalog/purchase/request/fetch-all-without-rfq?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&scope=${scope}&type=${type}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    createPO: builder.mutation({
      query: (reqBody) => ({
        url: "/catalog/purchase/create-po",
        method: "POST",
        body: reqBody,
        credentials: "include",
      }),
    }),

    fetchRFQSuppliers: builder.query({
      query: ({ po_req_id }) => ({
        url: `rfq/suppliers?po_req_id=${po_req_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchRFQSuppliersProducts: builder.query({
      query: ({ supplier_id, po_req_id }) => ({
        url: `rfq/product?po_req_id=${po_req_id}&supplier_id=${supplier_id}`,
        method: "GET",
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
        startDate,
        endDate,
        supplier_id
      }) => ({
        url: `catalog/purchase/order/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&scope=${scope}&type=${type}&status=${status}&startDate=${startDate}&endDate=${endDate}&supplier_id=${supplier_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    validatePOs: builder.mutation({
      query: ({ id, valid, notes }) => ({
        url: "catalog/purchase/order/approve",
        method: "POST",
        body: { id, valid, notes },
        credentials: "include",
      }),
    }),

    cancelPO: builder.mutation({
      query: ({ id, valid, notes }) => ({
        url: "catalog/purchase/order/cancel",
        method: "POST",
        body: { id, valid, notes },
        credentials: "include",
      }),
    }),

    fetchPOsWithoutGR: builder.query({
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
        url: `catalog/purchase/order/without-gr?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&scope=${scope}&type=${type}&status=${status}`,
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
  useFetchPurchaseRequestsWithoutRFQsQuery,
  useCreatePOMutation,
  useFetchPurchaseRequestsWithoutPOsQuery,
  useFetchPurchaseOrdersQuery,
  useFetchPOsWithoutGRQuery,
  useFetchPRDashboardDataQuery,
  useFetchPODashboardDataQuery,
  useFetchRFQSuppliersQuery,
  useFetchRFQSuppliersProductsQuery,
  useValidatePOsMutation,
  useCancelPOMutation
} = procumentApi;
