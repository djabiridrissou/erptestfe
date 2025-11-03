import { inventorySlice } from "./../api/inventorySlice";

export const expenseReceiveApi = inventorySlice.injectEndpoints({
  endpoints: (builder) => ({
    receiveExpenseItem: builder.mutation({
      query: (reqBody) => ({
        url: "catalog/expense-receive/create",
        method: "POST",
        body: reqBody,
        credentials: "include",
      }),
    }),

    fetchExpensReceivingLog: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        created_by,
        startDate,
        endDate,
        supplier_id,
        status
      }) => ({
        url: `/catalog/expense-receive/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&supplier_id=${supplier_id}&created_by=${created_by}&startDate=${startDate}&endDate=${endDate}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchExpenseGRWithoutInvoice: builder.query({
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

export const {
  useReceiveExpenseItemMutation,
  useFetchExpensReceivingLogQuery,
  useFetchExpenseGRWithoutInvoiceQuery,
} = expenseReceiveApi;
