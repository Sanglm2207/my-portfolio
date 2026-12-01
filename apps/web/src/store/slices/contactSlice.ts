import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import { IApiResponse, IContactRequest } from '@portfolio/shared';
import { axiosClient } from '../../api/axiosClient';

export interface ContactState {
  loading: boolean;
  successMessage: string | null;
  error: string | null;
}

const initialState: ContactState = {
  loading: false,
  successMessage: null,
  error: null,
};

export const sendContactForm = createAsyncThunk<string, IContactRequest, { rejectValue: string }>(
  'contact/send',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post<IApiResponse>('/contact', payload);
      return res.data.message;
    } catch (err) {
      const axiosErr = err as AxiosError<IApiResponse>;
      return rejectWithValue(axiosErr.response?.data?.message || 'Gửi liên hệ thất bại.');
    }
  }
);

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
export default contactSlice.reducer;
