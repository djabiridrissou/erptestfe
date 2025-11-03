import { financeSlice } from "../api/financeSlice";

export const rfqApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    fetchAllRequisitions: builder.query({
      query: ({ projectScheduleId }) => ({
        url: `/requisition/all?projectScheduleId=${projectScheduleId}`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const { useFetchAllRequisitionsQuery } = rfqApi;
