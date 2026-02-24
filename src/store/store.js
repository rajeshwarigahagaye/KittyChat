import { configureStore } from '@reduxjs/toolkit';
import { serializationMiddleware } from './middleware/serializationMiddleware';

// Example slice - replace with your actual slices
import userSlice from './slices/userSlice';

export const store = configureStore({
  reducer: {
    user: userSlice,
    // Add your other slices here
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // Disable RTK's built-in serialization check since we have our custom one
      serializableCheck: false,
    }).concat(serializationMiddleware),
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;