import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { employeeLogin } from "../employee-portal-api/authSlice";

export const employee_portalSlice = createApi({
  reducerPath: "employee-api",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_PUBLIC_SERVER_URI_HR,
  }),
  endpoints: (builder) => ({
    loadEmployee: builder.query({
      query: () => ({
        url: "/auth/load",
        method: "GET",
        credentials: "include",
      }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          const results = await queryFulfilled;
          dispatch(
            employeeLogin({
              token: results.data.token,
              employee: results.data.employee,
              message: results.data.message,
            })
          );
        } catch (error: any) {
          console.log(error);
        }
      },
    }),
  }),
});

export const { useLoadEmployeeQuery } = employee_portalSlice;
