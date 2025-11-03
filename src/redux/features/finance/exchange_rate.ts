import { financeSlice } from "../api/financeSlice";

export const exchangeRatesApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    editExchageRate: builder.mutation({
      query: ({ from, to, rate, id }) => ({
        url: `/rate-card/update?id=${id}`,
        method: "PATCH",
        body: { from, to, rate },
        credentials: "include",
      }),
    }),

    fetchExchageRatess: builder.query({
      query: ({ page, limit, searchTerm, sortOrder, sortField }) => ({
        url: `/rate-card/all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),
    fetchCurrencies: builder.query({
      query: () => ({
        url: `/rate-card/currencies`,
        method: "GET",
        credentials: "include",
      }),
    })
  
  }),
});

export const {
  useEditExchageRateMutation,
  useFetchExchageRatessQuery,
  useFetchCurrenciesQuery
} = exchangeRatesApi;
