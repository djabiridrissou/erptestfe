import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const accountSlice = createApi({
  reducerPath: "accounts",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_PUBLIC_SERVER_URI_ACCOUNTS,
  }),
  endpoints: () => ({}),
});

export const {} = accountSlice;
