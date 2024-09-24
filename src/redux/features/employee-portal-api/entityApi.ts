import { employee_portalSlice } from "../api/employee-portalSlice";

export const entityApi = employee_portalSlice.injectEndpoints({
  endpoints: (builder) => ({
    entityReportees: builder.query<
      any,
      {
        page: number;
        limit: any;
        searchTerm: string;
        sortOrder: string;
        sortField: string;
        entity_id: string;
      }
    >({
      query: ({
        page,
        limit,
        searchTerm,
        sortField,
        sortOrder,
        entity_id,
      }) => ({
        url: `/entity/reportees?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&entity_id=${entity_id}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),

    entityStaffs: builder.query({
      query: ({
        page,
        limit,
        searchTerm,
        sortField,
        sortOrder,
        entity_id,
      }) => ({
        url: `/entity/staff?page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}&entity_id=${entity_id}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
  }),
});

export const { useEntityReporteesQuery, useEntityStaffsQuery } = entityApi;
