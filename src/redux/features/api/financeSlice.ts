import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const financeSlice = createApi({
  reducerPath: "finance",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_PUBLIC_SERVER_URI_FINANCE,
  }),
  endpoints: () => ({}),
});

export const {} = financeSlice;
