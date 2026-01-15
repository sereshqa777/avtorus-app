import { configureStore } from "@reduxjs/toolkit";
import { api } from "./api";
import compareReducer from "./compareSlice";

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    compare: compareReducer
  },
  middleware: (gDM) => gDM().concat(api.middleware)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
