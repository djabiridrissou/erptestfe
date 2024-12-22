import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const catalogSlice = createApi({
  reducerPath: "catalog",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_PUBLIC_SERVER_URI_CATALOG,
  }),
  endpoints: () => ({}),
});

export const {} = catalogSlice;
