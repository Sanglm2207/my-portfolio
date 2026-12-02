import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from './auth';
import { blogReducer } from './blog';
import { commentersReducer } from './commenters';

export const store = configureStore({
  reducer: { 
    auth: authReducer, 
    blog: blogReducer, 
    commenters: commentersReducer
  },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
