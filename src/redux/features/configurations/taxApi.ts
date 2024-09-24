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
  }),
});

export const {
    useTaxListQuery,
    useTaxUpdateMutation
} = taxApi;
