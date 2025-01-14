import { financeSlice } from "../api/financeSlice";

export const apApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    createExpenseBill: builder.mutation({
      query: (formData) => ({
        url: "purchase/expense/invoice/create",
        method: "POST",
        body: formData,
        credentials: "include",
      }),
    }),

    fetchExpenseBills: builder.query({
      query: ({ page, limit, searchTerm, sortField, sortOrder, status }) => ({
        url: `purchase/expense/invoice/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    approveBill: builder.mutation({
      query: ({ invoice_id, valid, comments }) => ({
        url: "payment-invoice/approve-invoice",
        method: "POST",
        body: { invoice_id, valid, comments },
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
  useCreateExpenseBillMutation,
  useFetchExpenseBillsQuery,
  useApproveBillMutation,
  useFetchAPDashboardDataQuery,
  usePayBillMutation,
} = apApi;
