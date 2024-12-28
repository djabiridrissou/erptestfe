import { financeSlice } from "../api/financeSlice";

export const rfqApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    createBill: builder.mutation({
      query: (formData) => ({
        url: "payment-invoice/create-request",
        method: "POST",
        body: formData,
        credentials: "include",
      }),
    }),

    fetchBills: builder.query({
      query: ({ page, limit, searchTerm, sortField, sortOrder, status }) => ({
        url: `payment-invoice/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    approveBill: builder.mutation({
      query: ({ invoice_id,valid, comments }) => ({
        url: "payment-invoice/approve-invoice",
        method: "POST",
        body: { invoice_id,valid, comments },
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
  useCreateBillMutation,
  useFetchBillsQuery,
  useApproveBillMutation,
  useFetchAPDashboardDataQuery,
  usePayBillMutation
} = rfqApi;
