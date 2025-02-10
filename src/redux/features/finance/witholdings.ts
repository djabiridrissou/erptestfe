import { financeSlice } from "../api/financeSlice";

export const witholdingApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    createWithholding: builder.mutation({
      query: ({ name, flag, rate, cc_id }) => ({
        url: `/tax-config/create`,
        method: "POST",
        body: { name, flag, rate, cc_id },
        credentials: "include",
      }),
    }),

    editWithholding: builder.mutation({
      query: ({ name, flag, rate, cc_id, id }) => ({
        url: `/tax-config/update?id=${id}`,
        method: "PATCH",
        body: { name, flag, rate, cc_id },
        credentials: "include",
      }),
    }),

    fetchWithholdings: builder.query({
      query: ({ page, limit, searchTerm, sortOrder, sortField, flag }) => ({
        url: `/tax-config/all?flag=${flag}&page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),
    fetchTDSBills: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortField,
        sortOrder,
        project_id,
        is_paid,
        tax_id,
      }) => ({
        url: `tax-expense/all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&project_id=${project_id}&is_paid=${is_paid}&tax_id=${tax_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    payTDSBill: builder.mutation({
      query: (formData) => ({
        url: "tax-expense/mark-paid",
        method: "POST",
        body: formData,
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useCreateWithholdingMutation,
  useEditWithholdingMutation,
  useFetchWithholdingsQuery,
  useFetchTDSBillsQuery,
  usePayTDSBillMutation
} = witholdingApi;
