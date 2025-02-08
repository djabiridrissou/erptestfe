import { accountSlice } from "../api/accountSlice";

export const coaApi = accountSlice.injectEndpoints({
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
        url: `/segment_items/cost_center_coa?page=${page}&limit=${limit}&sortOrder=${sortOrder}&sortField=${sortField}&searchQuery=${""}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    naturalAccountClass: builder.query({
      query: ({
        page = 1,
        limit = -1,
        sortOrder = "asc",
        sortField = "description",
        searchTerm,
      }) => ({
        url: `/account_class?page=${page}&limit=${limit}&sortOrder=${sortOrder}&sortField=${sortField}&searchQuery=${searchTerm}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    naturalAccountSubItems: builder.query({
      query: ({
        page,
        limit,
        sortOrder = "asc",
        sortField = "",
        searchTerm,
        accountClass,
      }) => ({
        url: `/account_sub_item?page=${page}&limit=${limit}&sortOrder=${sortOrder}&sortField=${sortField}&searchQuery=${searchTerm}&accountClass=${accountClass}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    naturalAccountSubSubItems: builder.query({
      query: ({ page, limit, sortOrder, sortField, searchTerm = "" }) => ({
        url: `/account_sub_sub_item?page=${page}&limit=${limit}&sortOrder=${sortOrder}&sortField=${sortField}&searchQuery=${searchTerm}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    fetchNaturalAccounts: builder.query({
      query: ({
        page,
        limit,
        sortOrder,
        sortField,
        searchTerm,
        accountClassId,
        accountSubItemId,
      }) => ({
        url: `/account_sub_sub_item?page=${page}&limit=${limit}&sortOrder=${sortOrder}&sortField=${sortField}&searchQuery=${searchTerm}&accountClassId=${accountClassId}&accountSubItemId=${accountSubItemId}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    createAccountSubSubItem: builder.mutation({
      query: ({ description, accountClassId, accountSubItemId }) => ({
        url: "/account_sub_sub_item/create",
        method: "POST",
        body: {
          accountClassId,
          accountSubItemId,
          description,
        },
        credentials: "include",
      }),
    }),

    createCostCode: builder.mutation({
      query: ({ description, code, coa_id }) => ({
        url: "/cost_code/create",
        method: "POST",
        body: {
          description,
          code,
          coa_id,
        },
        credentials: "include",
      }),
    }),

    fetchCostCodes: builder.query({
      query: ({ page, limit, sortOrder, sortField, searchTerm, coa_id }) => ({
        url: `/cost_code?page=${page}&limit=${limit}&sortOrder=${sortOrder}&sortField=${sortField}&searchQuery=${searchTerm}&coa_id=${coa_id}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    loadCostCodesData: builder.mutation({
      query: ({ doc }) => {
        const formData = new FormData();

        formData.append("file", doc);

        return {
          url: "/cost_code/upload",
          method: "POST",
          body: formData,
          credentials: "include" as const,
        };
      },
    }),
  }),
});

export const {
  useSetSegmentRuleMutation,
  useSegmentsListQuery,
  useSegmentsCodesQuery,
  useSetSegmentCodeMutation,
  useDepartmentSegmentCodesQuery,

  //
  useNaturalAccountClassQuery,
  useNaturalAccountSubItemsQuery,
  useNaturalAccountSubSubItemsQuery,
  useFetchNaturalAccountsQuery,
  useCreateAccountSubSubItemMutation,
  useCreateCostCodeMutation,
  useFetchCostCodesQuery,
  useLoadCostCodesDataMutation
} = coaApi;
