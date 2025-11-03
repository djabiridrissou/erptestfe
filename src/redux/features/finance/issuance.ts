import { financeSlice } from "../api/financeSlice";

export const issuancepi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    issueStockItem: builder.mutation({
      query: ({
        issued_to,
        product_id,
        quantity_issued,
        waybill_no,
        work_front,
        doc,
        items,
      }) => {
        const formData = new FormData();
        // Append data to FormData
        formData.append(`files`, doc);
        formData.append(`issued_to`, issued_to);
        formData.append(`product_id`, product_id);
        formData.append(`quantity_issued`, quantity_issued);
        formData.append(`waybill_no`, waybill_no);
        formData.append(`work_front`, work_front);
        formData.append(`items`, JSON.stringify(items));

        return {
          url: "/issuance/create",
          method: "POST",
          body: formData,
          credentials: "include",
        };
      },
    }),

    // issueStockItem: builder.mutation({
    //   query: (reqBody) => ({
    //     url: "/issuance/create",
    //     method: "POST",
    //     body: reqBody,
    //     credentials: "include",
    //   }),
    // }),

    editIssuedStockItem: builder.mutation({
      query: ({ reqBody, id }) => ({
        url: `/issuance/update`,
        method: "PATCH",
        body: reqBody,
        credentials: "include",
      }),
    }),

    fetchDistributionLog: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortOrder,
        sortField,
        startDate,
        endDate,
      }) => ({
        url: `/issuance/fetch-all?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&startDate=${startDate}&endDate=${endDate}`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useIssueStockItemMutation,
  useEditIssuedStockItemMutation,
  useFetchDistributionLogQuery,
} = issuancepi;
