import { inventorySlice } from "../api/inventorySlice";

export const rfqApi = inventorySlice.injectEndpoints({
  endpoints: (builder) => ({
    // attachRFQtoPR: builder.mutation({
    //   query: ({ po_req_id, suppliers }) => ({
    //     url: "rfq/create",
    //     method: "POST",
    //     body: { po_req_id, suppliers },
    //     credentials: "include",
    //   }),
    // }),
    attachRFQtoPR: builder.mutation({
      query: (formData) => ({
        url: "rfq/create",
        method: "POST",
        body: formData, // Directly pass the FormData object
        credentials: "include",
      }),
    }),
    
    updateAttachedRFQtoPR: builder.mutation({
      query: (formData) => ({
        url: "rfq/update",
        method: "PATCH",
        body: formData,
        credentials: "include",
      }),
    }),

    fetchPRWithRFQ: builder.query({
      query: ({ page, limit, searchTerm, sortField, sortOrder, status }) => ({
        url: `rfq/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    awardPOToSupplier: builder.mutation({
      query: ({ rfq_id,comments }) => ({
        url: "rfq/approve",
        method: "POST",
        body: { rfq_id,comments },
        credentials: "include",
      }),
    }),

    fetchAPDashboardData: builder.query({
      query: () => ({
        url: `/payment-invoice/dashboard`,
        method: "GET",
        credentials: "include",
      }),
    }),

    payBill: builder.mutation({
      query: (formData) => ({
        url: "payment-invoice/mark-paid",
        method: "POST",
        body: formData,
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useAttachRFQtoPRMutation,
  useUpdateAttachedRFQtoPRMutation,
  useFetchPRWithRFQQuery,
  useAwardPOToSupplierMutation,
  useFetchAPDashboardDataQuery,
  usePayBillMutation,
} = rfqApi;
