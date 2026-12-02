import { createAsyncThunk } from '@reduxjs/toolkit';
import { axiosClient, getApiError } from '../../api/axiosClient';
import type { AdminPost, PostInput, PostStatus } from './types';

export const fetchAdminPosts = createAsyncThunk<AdminPost[], void, { rejectValue: string }>(
  'blog/fetchAdminPosts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get('/admin/posts');
      return response.data.data as AdminPost[];
    } catch (error) {
      return rejectWithValue(getApiError(error));
    }
  },
);

export const fetchAdminPost = createAsyncThunk<AdminPost, string, { rejectValue: string }>(
  'blog/fetchAdminPost',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get(`/admin/posts/${id}`);
      return response.data.data as AdminPost;
    } catch (error) {
      return rejectWithValue(getApiError(error));
    }
  },
);

export const saveAdminPost = createAsyncThunk<
  AdminPost,
  { id?: string; post: PostInput },
  { rejectValue: string }
>('blog/saveAdminPost', async ({ id, post }, { rejectWithValue }) => {
  try {
    const response = id
      ? await axiosClient.put(`/admin/posts/${id}`, post)
      : await axiosClient.post('/admin/posts', post);
    return response.data.data as AdminPost;
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const updateAdminPostStatus = createAsyncThunk<
  AdminPost,
  { id: string; status: PostStatus },
  { rejectValue: string }
>('blog/updateAdminPostStatus', async ({ id, status }, { rejectWithValue }) => {
  try {
    const response = await axiosClient.patch(`/admin/posts/${id}/status`, { status });
    return response.data.data as AdminPost;
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});
