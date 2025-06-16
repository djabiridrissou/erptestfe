import { employee_portalSlice } from "../api/employee-portalSlice";

export const requisitionsApi = employee_portalSlice.injectEndpoints({
  endpoints: (builder) => ({
    fetchStockItems: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        project_id,
      }) => ({
        url: `/stock-requests/products/all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&project_id=${project_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    createStockRequest: builder.mutation({
      query: (payload) => {
        return {
          url: "/stock-requests/create",
          method: "POST",
          body: payload,
          credentials: "include",
        };
      },
    }),

    editStockRequest: builder.mutation({
      query: ({ payload, id }) => {
        return {
          url: `/stock-requests/update/${id}`,
          method: "PATCH",
          body: payload,
          credentials: "include",
        };
      },
    }),

    deletePurchaseRequest: builder.mutation({
      query: (id) => ({
        url: `/stock-requests/delete/${id}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),

    fetchMyStockRequests: builder.query({
      query: ({ page, limit, searchTerm, sortOrder, sortField, status }) => ({
        url: `/stock-requests/fetch_my_requests?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchApproverStockRequests: builder.query({
      query: ({ page, limit, searchTerm, sortOrder, sortField, status }) => ({
        url: `/stock-requests/fetch_approvers_requests?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    validateStockRequest: builder.mutation({
      query: ({ id, status, approval_comment }) => ({
        url: `/stock-requests/decision/${id}`,
        method: "POST",
        body: { id, status, approval_comment },
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useFetchStockItemsQuery,
  useCreateStockRequestMutation,
  useEditStockRequestMutation,
  useDeletePurchaseRequestMutation,
  useFetchMyStockRequestsQuery,
  useFetchApproverStockRequestsQuery,
  useValidateStockRequestMutation,
} = requisitionsApi;
