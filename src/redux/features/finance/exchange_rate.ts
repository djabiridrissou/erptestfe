import { financeSlice } from "../api/financeSlice";

export const suppliersApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    createSupplier: builder.mutation({
      query: (reqBody) => ({
        url: "/suppliers/create",
        method: "POST",
        body: reqBody,
        credentials: "include",
      }),
    }),

    editSupplier: builder.mutation({
      query: ({ reqBody, id }) => ({
        url: `/suppliers/update?id=${id}`,
        method: "PATCH",
        body: reqBody,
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
  useCreateSupplierMutation,
  useEditSupplierMutation,
  useFetchExchageRatessQuery,
  useDeleteSuppliersMutation,
} = suppliersApi;
