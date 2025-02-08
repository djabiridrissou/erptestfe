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

    approveExpenseBill: builder.mutation({
      query: ({ invoice_id, valid, comments }) => ({
        url: "purchase/expense/invoice/approve",
        method: "POST",
        body: { invoice_id, valid, comments },
        credentials: "include",
      }),
    }),

    fetchExpenseAPDashboardData: builder.query({
      query: () => ({
        url: `/purchase/expense/dashboard`,
        method: "GET",
        credentials: "include",
      }),
    }),

    payExpenseBill: builder.mutation({
      query: (formData) => ({
        url: "purchase/expense/invoice/mark-paid",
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
  useApproveExpenseBillMutation,
  useFetchExpenseAPDashboardDataQuery,
  usePayExpenseBillMutation,
} = apApi;
