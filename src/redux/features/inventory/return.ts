import { inventorySlice } from "./../api/inventorySlice";

export const issuancepi = inventorySlice.injectEndpoints({
  endpoints: (builder) => ({
    returnStockItem: builder.mutation({
      query: (reqBody) => ({
        url: "issuance-return/create",
        method: "POST",
        body: reqBody,
        credentials: "include",
      }),
    }),

    fetchReturnedLog: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        po_id,
        created_by,
      }) => ({
        url: `/issuance-return/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&po_id=${po_id}&created_by=${created_by}`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const { useReturnStockItemMutation, useFetchReturnedLogQuery } = issuancepi;
