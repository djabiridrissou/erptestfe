import { inventorySlice } from "./../api/inventorySlice";

export const issuancepi = inventorySlice.injectEndpoints({
  endpoints: (builder) => ({
    receiveStockItem: builder.mutation({
      query: (reqBody) => ({
        url: "catalog/delivery/create",
        method: "POST",
        body: reqBody,
        credentials: "include",
      }),
    }),

    fetchReceivingLog: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        po_id,
        created_by,
        startDate,
        endDate,
        supplier_id,
        status,
      }) => ({
        url: `/catalog/delivery/all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&po_id=${po_id}&created_by=${created_by}&startDate=${startDate}&endDate=${endDate}&supplier_id=${supplier_id}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),


    fetchGRWithoutInvoice: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        po_id,
        created_by,
      }) => ({
        url: `/catalog/delivery/without-invoice?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const { useReceiveStockItemMutation, useFetchReceivingLogQuery, useFetchGRWithoutInvoiceQuery } = issuancepi;
