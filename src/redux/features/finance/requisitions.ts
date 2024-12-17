import { financeSlice } from "../api/financeSlice";

export const requisitionsApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    createRequisitions: builder.mutation({
      query: ({
        subject,
        quantity,
        item_id,
        estimate_schedule_id,
        budget_schedule_id,
        files,
      }) => {
        // Create FormData and append fields
        const formData = new FormData();
        formData.append("subject", subject);
        formData.append("quantity", quantity.toString());
        formData.append("item_id", item_id || "");
        formData.append("estimate_schedule_id", estimate_schedule_id || "");
        formData.append("budget_schedule_id", budget_schedule_id || "");

        // Append files to FormData only if they exist
        if (files && files.length > 0) {
          files.forEach((file: File) => {
            formData.append("files", file);
          });
        }

        return {
          url: "/requisition/make-requisition",
          method: "POST",
          body: formData,
          credentials: "include",
        };
      },
    }),

    fetchAllRequisitions: builder.query({
      query: ({ projectScheduleId }) => ({
        url: `/requisition/all?projectScheduleId=${projectScheduleId}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    makeRequestDecision: builder.mutation({
      query: ({ valid, id, notes }) => ({
        url: `/requisition/update?id=${id}`,
        method: "PATCH",
        body: { valid, notes },
        credentials: "include",
      }),
    }),

    shortageRequestDecision: builder.mutation({
      query: ({ id }) => ({
        url: `/requisition/shortage-requisition?id=${id}`,
        method: "PATCH",
        // body: { valid },
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useCreateRequisitionsMutation,
  useFetchAllRequisitionsQuery,
  useMakeRequestDecisionMutation,
  useShortageRequestDecisionMutation,
} = requisitionsApi;
