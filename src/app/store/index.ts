import { configureStore } from "@reduxjs/toolkit/react";
import { authenticationSlice } from "@entities/user/model/authentication.slice";

import { userApi } from "@/entities/user/api/user.api";

export const store = configureStore({
  reducer: {
    // slices
    [authenticationSlice.reducerPath]: authenticationSlice.reducer,

    // api
    [userApi.reducerPath]: userApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(userApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
