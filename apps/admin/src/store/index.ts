import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import blogReducer from './slices/blogSlice';
import commenterReducer from './slices/commenterSlice';

export const store = configureStore({ reducer: { auth: authReducer, blog: blogReducer, commenters: commenterReducer } });
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
