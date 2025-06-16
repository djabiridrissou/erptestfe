import { inventorySlice } from "../api/inventorySlice";

export const requisitionsApi = inventorySlice.injectEndpoints({
  endpoints: (builder) => ({
    createPurchaseRequest: builder.mutation({
      query: (payload) => {
        const formData = new FormData();
        // Append data to FormData
        // formData.append(`files`, payload.doc);
        // formData.append("items", JSON.stringify(payload.items));
        // formData.append(`type`, payload.type);
        // formData.append(`project_id`, payload.project_id);
        // formData.append(`due_date`, payload.due_date);
        // formData.append(`description`, payload.description);
        // formData.append(`priority`, payload.priority);

        return {
          url: "catalog/purchase/create-request",
          method: "POST",
          body: payload,
          credentials: "include",
        };
      },
    }),

    editPurchaseRequest: builder.mutation({
      query: ({ payload, id }) => {
        const formData = new FormData();
        // Append data to FormData
        // formData.append(`files`, payload.doc);
        // formData.append("items", JSON.stringify(payload.items));
        // formData.append(`type`, payload.type);
        // formData.append(`project_id`, payload.project_id);
        // formData.append(`due_date`, payload.due_date);
        // formData.append(`description`, payload.description);
        // formData.append(`priority`, payload.priority);

        return {
          url: `catalog/purchase/update-request/${id}`,
          method: "PATCH",
          body: payload,
          credentials: "include",
        };
      },
    }),

    deletePurchaseRequest: builder.mutation({
      query: (id) => ({
        url: `/catalog/purchase/delete-request/${id}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),

    editStockItem: builder.mutation({
      query: ({ reqBody, id }) => ({
        url: `/catalog/update?productId=${id}`,
        method: "PATCH",
        body: reqBody,
        credentials: "include",
      }),
    }),

    fetchPurchaseRequests: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        scope,
        type,
        status,
      }) => ({
        url: `catalog/purchase/request/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&scope=${scope}&type=${type}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchApproversPurchaseRequests: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        scope,
        type,
        status,
      }) => ({
        url: `catalog/purchase/request/approvers-requests?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&scope=${scope}&type=${type}&status=${status}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    validatePRs: builder.mutation({
      query: ({ id, valid, approve_line_items, comments }) => ({
        url: "catalog/purchase/validate-request",
        method: "POST",
        body: { id, valid, comments, approve_line_items },
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useCreatePurchaseRequestMutation,
  useEditPurchaseRequestMutation,
  useDeletePurchaseRequestMutation,
  useFetchPurchaseRequestsQuery,
  useFetchApproversPurchaseRequestsQuery,
  useValidatePRsMutation,
  useEditStockItemMutation,
} = requisitionsApi;
