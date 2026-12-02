import { createAsyncThunk } from '@reduxjs/toolkit';
import { axiosClient, getApiError } from '../../api/axiosClient';

export const checkSession = createAsyncThunk('auth/checkSession', async () => {
  const response = await axiosClient.get('/auth/me');
  return response.data.data.username as string;
});

export const login = createAsyncThunk<
  string,
  { username: string; password: string },
  { rejectValue: string }
>('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const response = await axiosClient.post('/auth/login', credentials);
    return response.data.data.username as string;
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const logout = createAsyncThunk('auth/logout', async () => {
  await axiosClient.post('/auth/logout');
});
