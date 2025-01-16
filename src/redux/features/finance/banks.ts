import { financeSlice } from "../api/financeSlice";

export const banksApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    createBankAccout: builder.mutation({
      query: (reqBody) => ({
        url: "/treasury/bank-accounts/create",
        method: "POST",
        body: reqBody,
        credentials: "include",
      }),
    }),
    fetchAllBankAccountsAndAssociatedCashbook: builder.query({
      query: ({ page, limit, searchTerm, sortOrder, sortField }) => ({
        url: `/treasury/bank-accounts/all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchCasbookData: builder.query({
      query: ({
        account_id,
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
      }) => ({
        url: `/treasury/bank-accounts/transactions?account_id=${account_id}&page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useCreateBankAccoutMutation,
  useFetchAllBankAccountsAndAssociatedCashbookQuery,
  useFetchCasbookDataQuery
} = banksApi;
