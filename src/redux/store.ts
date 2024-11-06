import { configureStore } from '@reduxjs/toolkit';
import WindowSizeSlice from "./slices/WindowSizeSlice";

const store = configureStore({
  reducer: {
    // Add reducers here
    screenSize:WindowSizeSlice,

  },
});

export default store;


// Export the type of the RootState
export type RootState = ReturnType<typeof store.getState>;
// Export the type of the AppDispatch
export type AppDispatch = typeof store.dispatch;