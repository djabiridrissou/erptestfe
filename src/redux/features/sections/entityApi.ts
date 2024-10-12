import { apiSlice } from "../api/apiSlice";

export const entityApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    employeeListByEntity: builder.query<
      any,
      {
        entityId: any;
      }
    >({
      query: ({ entityId }) => ({
        url: `/entity/employees?entity_id=${entityId}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),

    entityList: builder.query<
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
        url: `/entity/list?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    entityFullList: builder.query({
      query: () => ({
        url: `/entity/full_list`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    entityStore: builder.mutation({
      query: ({
        name,
        designation,
        // email,
        // phone,
        location,
        head_start_date,
        head_end_date,
        reporting_entity_id,
        head_id,
      }) => ({
        url: "/entity/store",
        method: "POST",
        body: {
          name,
          designation,
          // email,
          // phone,
          location,
          head_start_date,
          head_end_date,
          reporting_entity_id,
          head_id,
        },
        credentials: "include" as const,
      }),
    }),
    entityUpdate: builder.mutation<
      any,
      {
        idToEdit: string;
        name: string;
        designation: string;
        // email: string;
        // phone: string;
        location: string;
        head_start_date: string;
        head_end_date: string;
        reporting_entity_id?: string;
        head_id?: string;
      }
    >({
      query: ({
        idToEdit,
        name,
        designation,
        // email,
        // phone,
        location,
        head_start_date,
        head_end_date,
        reporting_entity_id,
        head_id,
      }) => ({
        url: `/entity/update/`,
        method: "PATCH",
        body: {
          _id: idToEdit,
          name,
          designation,
          // email,
          // phone,
          location,
          head_start_date,
          head_end_date,
          reporting_entity_id,
          head_id,
        },
        credentials: "include" as const,
      }),
    }),
    appointEntityHead: builder.mutation<
      any,
      {
        idToEdit: string;
        new_head_id: string;
        head_start_date: string;
        head_end_date: string;
      }
    >({
      query: ({ idToEdit, new_head_id, head_start_date, head_end_date }) => ({
        url: `/entity/select_head`,
        method: "PATCH",
        body: { _id: idToEdit, new_head_id, head_start_date, head_end_date },
        credentials: "include" as const,
      }),
    }),
    entityDelete: builder.mutation({
      query: (id) => ({
        url: `/entity/delete/${id}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useEmployeeListByEntityQuery,
  useEntityListQuery,
  useEntityFullListQuery,
  useEntityStoreMutation,
  useEntityUpdateMutation,
  useAppointEntityHeadMutation,
  useEntityDeleteMutation,
} = entityApi;
