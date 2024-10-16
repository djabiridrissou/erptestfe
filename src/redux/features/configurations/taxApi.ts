import { apiSlice } from "../api/apiSlice";

export const taxApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    taxList: builder.query({
      query: () => ({
        url: `/configs/tax/find`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    taxUpdate: builder.mutation({
      query: ({ tax }) => ({
        url: "/configs/tax/update",
        method: "PATCH",
        body: { tax },
        credentials: "include",
      }),
    }),

    casualWorkerTaxList: builder.query({
      query: () => ({
        url: `/configs/casual-worker-tax`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),

    casualWorkerUpdate: builder.mutation({
      query: ({ casual_worker_tax }) => ({
        url: "/configs/casual-worker-tax/update",
        method: "PATCH",
        body: { casual_worker_tax },
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useTaxListQuery,
  useTaxUpdateMutation,
  useCasualWorkerTaxListQuery,
  useCasualWorkerUpdateMutation,
} = taxApi;
