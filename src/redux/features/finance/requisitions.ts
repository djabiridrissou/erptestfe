import { financeSlice } from "../api/financeSlice";

export const requisitionsApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    createRequisitions: builder.mutation({
      query: (formData) => {
        return {
          url: "/purchase/expense/create",
          method: "POST",
          body: formData,
          credentials: "include",
        };
      },
    }),

    editRequisition: builder.mutation({
      query: ({ formData, id }) => {
        return {
          url: `/purchase/expense/update?id=${id}`,
          method: "PATCH",
          body: formData,
          credentials: "include",
        };
      },
    }),

    fetchAllRequisitions: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortField,
        sortOrder,
        project_id,
        status,
        startDate,
        endDate,
        supplier_id
      }) => ({
        url: `/purchase/expense/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&project_id=${project_id}&status=${status}&startDate=${startDate}&endDate=${endDate}&supplier_id=${supplier_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchRequisitionsWithoutInvoice: builder.query({
      query: ({ page, limit, sortField, sortOrder,status }) => ({
        url: `/purchase/expense/without-invoice?page=${page}&limit=${limit}&sortOrder=${sortOrder}&sortField=${sortField}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchExpensePOsRequirignReceiptWithoutGR: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
      }) => ({
        url: `/purchase/expense/undelivered?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    validateExpenseRequest: builder.mutation({
      query: ({ req_id, valid, comments }) => ({
        url: "purchase/expense/validate",
        method: "POST",
        body: { req_id, valid, comments },
        credentials: "include",
      }),
    }),

    cancelOtherPO: builder.mutation({
      query: ({ id, valid, notes }) => ({
        url: "purchase/expense/cancel",
        method: "POST",
        body: { id, valid, notes },
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useCreateRequisitionsMutation,
  useEditRequisitionMutation,
  useFetchAllRequisitionsQuery,
  useFetchExpensePOsRequirignReceiptWithoutGRQuery,
  useValidateExpenseRequestMutation,
  useFetchRequisitionsWithoutInvoiceQuery,
  useCancelOtherPOMutation
} = requisitionsApi;
