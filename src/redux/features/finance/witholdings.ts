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

    deleteSuppliers: builder.mutation({
      query: ({ id }) => ({
        url: `/suppliers/delete?id=${id}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useCreateWithholdingMutation,
  useEditWithholdingMutation,
  useFetchWithholdingsQuery,
  useDeleteSuppliersMutation,
} = witholdingApi;
