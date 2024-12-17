import { financeSlice } from "../api/financeSlice";

export const suppliersApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    loadSuppliers: builder.mutation({
      query: ({ doc }) => {
        const formData = new FormData();

        formData.append("file", doc);

        return {
          url: "/suppliers/upload",
          method: "POST",
          body: formData,
          credentials: "include" as const,
        };
      },
    }),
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

    fetchSuppliers: builder.query({
      query: ({ page, limit, searchTerm, sortOrder, sortField }) => ({
        url: `/suppliers/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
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
  useLoadSuppliersMutation,
  useCreateSupplierMutation,
  useEditSupplierMutation,
  useFetchSuppliersQuery,
  useDeleteSuppliersMutation,
} = suppliersApi;
