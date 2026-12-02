import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosError } from 'axios';
import type { IApiResponse, IContactRequest } from '@portfolio/shared';
import { axiosClient } from '../../api/axiosClient';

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
