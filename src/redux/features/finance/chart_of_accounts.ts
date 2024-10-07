import { financeApi } from "./../api/financeSlice";

export const coaApi = financeApi.injectEndpoints({
  endpoints: (builder) => ({
    segmentsList: builder.query({
      query: () => ({
        url: `/segment_items/names`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const { useSegmentsListQuery } = coaApi;
