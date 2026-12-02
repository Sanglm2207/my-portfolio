import { createSlice } from '@reduxjs/toolkit';
import { sendContactForm } from './actions';
import type { ContactState } from './types';

const initialState: ContactState = {
  loading: false,
  successMessage: null,
  error: null,
};

const contactSlice = createSlice({
  name: 'contact',
  initialState,
  reducers: {
    resetContactStatus: (state) => {
      state.successMessage = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendContactForm.pending, (state) => {
        state.loading = true;
        state.successMessage = null;
        state.error = null;
      })
      .addCase(sendContactForm.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(sendContactForm.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? null;
      });
  },
});

export const { resetContactStatus } = contactSlice.actions;
export const contactReducer = contactSlice.reducer;
