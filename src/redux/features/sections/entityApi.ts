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

    entityList: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortField,
        sortOrder,
        designation,
      }) => ({
        url: `/entity/list?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&designation=${designation}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    entityFullList: builder.query({
      query: ({ designation = "" }) => ({
        url: `/entity/full_list?designation=${designation}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
    entityStore: builder.mutation({
      query: ({ name, designation, from, to, reporting_entity_id }) => {
        // Define the base body object with the always-required fields
        const body: {
          name: string;
          designation: string;
          from?: string;
          to?: string;
          reporting_entity_id?: string;
        } = {
          name,
          designation,
        };

        // Conditionally add fields based on the type
        if (designation === "department") {
          // Ensure `from` and `to` have equal lengths by padding with zeros
          const maxLength = Math.max(from.length, to.length);

          body.from = from.padStart(maxLength, "0"); // Add leading zeros to `from`
          body.to = to.padStart(maxLength, "0"); // Add leading zeros to `to`
        } else if (designation === "unit") {
          body.reporting_entity_id = reporting_entity_id;
        }

        return {
          url: "/entity/store",
          method: "POST",
          body,
          credentials: "include",
        };
      },
    }),

    // entityUpdate: builder.mutation({
    //   query: ({
    //     idToEdit,
    //     name,
    //     designation,
    //     from,
    //     to,
    //     reporting_entity_id,
    //   }) => ({
    //     url: `/entity/update/`,
    //     method: "PATCH",
    //     body: {
    //       _id: idToEdit,
    //       name,
    //       designation,
    //       from,
    //       to,
    //       reporting_entity_id,
    //     },
    //     credentials: "include" as const,
    //   }),
    // }),

    entityUpdate: builder.mutation({
      query: ({
        idToEdit,
        name,
        designation,
        from,
        to,
        reporting_entity_id,
      }) => {
        // Define the base body object with the always-required fields
        const body: {
          _id: string;
          name: string;
          designation: string;
          from?: string;
          to?: string;
          reporting_entity_id?: string;
        } = {
          name,
          designation,
          _id: idToEdit,
        };

        // Conditionally add fields based on the type
        if (designation === "department") {
          // Ensure `from` and `to` have equal lengths by padding with zeros
          const maxLength = Math.max(from.length, to.length);

          body.from = from.padStart(maxLength, "0"); // Add leading zeros to `from`
          body.to = to.padStart(maxLength, "0"); // Add leading zeros to `to`
        } else if (designation === "unit") {
          body.reporting_entity_id = reporting_entity_id;
        }

        return {
          url: `/entity/update`,
          method: "PATCH",
          body,
          credentials: "include",
        };
      },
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
