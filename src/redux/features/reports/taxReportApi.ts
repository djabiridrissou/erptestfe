import { apiSlice } from "../api/apiSlice";

export const taxReportApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    taxReport: builder.query<
      any,
      {
        page: number;
        limit: any;
        searchTerm: string;
        sortOrder: string;
        sortField: string;
        month: string;
        year: string;
        forecast: number | string;
      }
    >({
      query: ({
        page,
        limit,
        searchTerm,
        sortField,
        sortOrder,
        month,
        year,
        forecast,
      }) => ({
        url: `/reports/reports-tax?month=${month}&year=${year}&forecast=${forecast}&page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
  }),
});

export const { useTaxReportQuery } = taxReportApi;
