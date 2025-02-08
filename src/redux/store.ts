"use client";
import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "./features/api/apiSlice";
import authSlice from "./features/auth/authSlice";
import { employee_portalSlice } from "./features/api/employee-portalSlice";
import employeeAuthSlice from "./features/employee-portal-api/authSlice";
import { accountSlice } from "./features/api/accountSlice";
import { financeSlice } from "./features/api/financeSlice";
import { inventorySlice } from "./features/api/inventorySlice";
import { catalogSlice } from "./features/api/catalogSlice";


const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    [accountSlice.reducerPath]: accountSlice.reducer,
    [financeSlice.reducerPath]: financeSlice.reducer,
    [inventorySlice.reducerPath]: inventorySlice.reducer,
    [catalogSlice.reducerPath]: catalogSlice.reducer,

    
    [employee_portalSlice.reducerPath]: employee_portalSlice.reducer,
    auth: authSlice,
    employee_auth: employeeAuthSlice,
  },
  devTools: false,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(apiSlice.middleware)
      .concat(accountSlice.middleware)
      .concat(financeSlice.middleware)
      .concat(inventorySlice.middleware)
      .concat(catalogSlice.middleware)
      .concat(employee_portalSlice.middleware),
});

//when the application refreshes, call the refreshToken
const initializeApp = async () => {
  await store.dispatch(
    apiSlice.endpoints.loadUser.initiate({}, { forceRefetch: true })
  );

  await store.dispatch(
    employee_portalSlice.endpoints.loadEmployee.initiate(
      {},
      { forceRefetch: true }
    )
  );
};

initializeApp();

export type RootState = ReturnType<typeof store.getState>;

export default store;
