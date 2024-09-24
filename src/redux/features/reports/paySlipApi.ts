import { apiSlice } from "../api/apiSlice";

export const paySlipApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    paySlipReport: builder.query<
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
        url: `/reports/reports-payslip?month=${month}&year=${year}&forecast=${forecast}&page=${page}&limit=${limit}&searchQuery=${searchTerm}&sortOrder=${sortOrder}&sortField=${sortField}`,
        method: "GET",
        credentials: "include" as const,
      }),
    }),
  }),
});

export const { usePaySlipReportQuery } = paySlipApi;
