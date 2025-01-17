import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const inventorySlice = createApi({
  reducerPath: "inventory",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_PUBLIC_SERVER_URI_INVENTORY,
  }),
  endpoints: () => ({}),
});

export const {} = inventorySlice;
