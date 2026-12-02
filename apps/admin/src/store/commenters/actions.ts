import { createAsyncThunk } from '@reduxjs/toolkit';
import { axiosClient, getApiError } from '../../api/axiosClient';
import type { AdminCommenter } from './types';

export const fetchAdminCommenters = createAsyncThunk<
  AdminCommenter[],
  void,
  { rejectValue: string }
>('commenters/fetchAdminCommenters', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosClient.get('/admin/commenters');
    return response.data.data as AdminCommenter[];
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});
