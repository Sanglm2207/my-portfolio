import { createSlice } from '@reduxjs/toolkit';
import { checkSession, login, logout } from './actions';
import type { AuthState } from './types';

const initialState: AuthState = {
  status: 'checking',
  username: null,
  submitting: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionExpired(state) {
      state.status = 'unauthenticated';
      state.username = null;
      state.submitting = false;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(checkSession.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.username = action.payload;
      })
      .addCase(checkSession.rejected, (state) => {
        state.status = 'unauthenticated';
        state.username = null;
      })
      .addCase(login.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.username = action.payload;
        state.submitting = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? 'Không thể đăng nhập.';
      })
      .addCase(logout.fulfilled, (state) => {
        state.status = 'unauthenticated';
        state.username = null;
      })
      .addCase(logout.rejected, (state) => {
        state.status = 'unauthenticated';
        state.username = null;
      });
  },
});

export const { sessionExpired } = authSlice.actions;
export const authReducer = authSlice.reducer;
