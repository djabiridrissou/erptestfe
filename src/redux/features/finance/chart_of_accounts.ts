import { financeSlice } from "./../api/financeSlice";

export const coaApi = financeSlice.injectEndpoints({
  endpoints: (builder) => ({
    setSegmentRule: builder.mutation({
      query: ({ segmentName, type, min, max, maxSize }) => {
        // Define the base body object with the always-required fields
        const body: {
          segmentName: string;
          type: string;
          min?: string;
          max?: string;
          length?: string;
        } = {
          segmentName,
          type,
        };

        // Conditionally add fields based on the type
        if (type === "number") {
          body.min = min;
          body.max = max;
        } else if (type === "string") {
          body.length = maxSize;
        }

        // Return the query configuration with the dynamically created body
        return {
          url: "/segment_rules",
          method: "POST",
          body,
          credentials: "include" as const,
        };
      },
    }),

    setSegmentCode: builder.mutation({
      query: ({ segment_item_name, code, description }) => ({
        url: "/segment_items",
        method: "POST",
        body: { segment_item_name, code, description },
        credentials: "include" as const,
      }),
    }),

    segmentsList: builder.query<any, {}>({
      query: () => ({
        url: `/segment_items/names`,
        method: "GET",
        credentials: "include",
      }),
    }),

    segmentsCodes: builder.query({
      query: ({ page, limit, segment, searchTerm }) => ({
        url: `/segment_items?page=${page}&limit=${limit}&segment_item_name=${segment}&searchQuery=${searchTerm}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    departmentSegmentCodes: builder.query({
      query: ({ page, limit, sortOrder, sortField, searchTerm }) => ({
        url: `/segment_items/cost_center_coa?page=${page}&limit=${limit}&sortOrder=${sortOrder}&sortField=${sortField}&searchQuery=${searchTerm}`,
        method: "GET",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useSetSegmentRuleMutation,
  useSegmentsListQuery,
  useSegmentsCodesQuery,
  useSetSegmentCodeMutation,
  useDepartmentSegmentCodesQuery,
} = coaApi;
