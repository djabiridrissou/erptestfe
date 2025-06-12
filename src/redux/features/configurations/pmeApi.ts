import { apiSlice } from "../api/apiSlice";

export const pmeApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    pmeList: builder.query<
      any,
      {
        page: number;
        limit: any;
        searchTerm: string;
        sortOrder: string;
        sortField: string;
      }
    >({
      query: ({ page, limit, searchTerm, sortField, sortOrder }) => ({
        url: `/pme/list?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include",
      }),
    }),
    pmeFullList: builder.query({
      query: () => ({
        url: `/pme/full_list`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    pmeStore: builder.mutation({
      query: ({
        name,
        level,
        type,
        allowance_uom,
        allowance_amount,
        from_date,
        to_date,
        users,
        allowance_percentage,
        allowance_percentage_to,
        allowance_perc_allowances_ids,
        deduction_uom,
        deduction_amount,
        deduction_percentage,
        deduction_percentage_to,
        deduction_perc_allowances_ids,
        deduction_category,
        bonus_amount,
        daily_allowance_amount,
      }) => ({
        url: "/pme/store",
        method: "POST",
        body: {
          name,
          level,
          type,
          allowance_uom,
          allowance_amount,
          from_date,
          to_date,
          users,
          allowance_percentage,
          allowance_percentage_to,
          allowance_perc_allowances_ids,
          deduction_uom,
          deduction_amount,
          deduction_percentage,
          deduction_percentage_to,
          deduction_perc_allowances_ids,
          deduction_category,
          bonus_amount,
          daily_allowance_amount
        },
        credentials: "include",
      }),
    }),
    pmeUpdate: builder.mutation({
      query: ({
        idToEdit,
        name,
        level,
        type,
        allowance_uom,
        allowance_amount,
        from_date,
        to_date,
        users: employees,
        allowance_percentage,
        allowance_percentage_to,
        allowance_perc_allowances_ids,
        deduction_uom,
        deduction_amount,
        deduction_percentage,
        deduction_percentage_to,
        deduction_perc_allowances_ids,
        deduction_category,
        bonus_amount,
        daily_allowance_amount
      }) => ({
        url: `/pme/update`,
        method: "PATCH",
        body: {
          _id: idToEdit,
          name,
          level,
          type,
          allowance_uom,
          allowance_amount,
          from_date,
          to_date,
          users: employees,
          allowance_percentage,
          allowance_percentage_to,
          allowance_perc_allowances_ids,
          deduction_uom,
          deduction_amount,
          deduction_percentage,
          deduction_percentage_to,
          deduction_perc_allowances_ids,
          deduction_category,
          bonus_amount,
          daily_allowance_amount
        },
        credentials: "include",
      }),
    }),
    pmeDelete: builder.mutation({
      query: (id) => ({
        url: `/pme/delete/${id}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  usePmeListQuery,
  usePmeFullListQuery,
  usePmeStoreMutation,
  usePmeUpdateMutation,
  usePmeDeleteMutation,
} = pmeApi;
