import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosError } from 'axios';
import type {
  IApiResponse,
  IBlogPost,
  IBlogRecommendations,
  IComment,
  ICommentPayload,
  ICreatePostRequest,
} from '@portfolio/shared';
import { axiosClient } from '../../api/axiosClient';
import type { VotePayload, VoteResult } from './types';

const extractErrorMessage = (err: unknown): string => {
  const axiosErr = err as AxiosError<IApiResponse>;
  return axiosErr.response?.data?.message || 'An error occurred. Please try again.';
};

export const fetchPosts = createAsyncThunk<IBlogPost[], void, { rejectValue: string }>(
  'blog/fetchPosts',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get<IApiResponse<IBlogPost[]>>('/posts');
      return res.data.data ?? [];
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err));
    }
  }
);

export const fetchPostDetail = createAsyncThunk<
  { post: IBlogPost; comments: IComment[] },
  string,
  { rejectValue: string }
>('blog/fetchPostDetail', async (slug, { rejectWithValue }) => {
  try {
    const res = await axiosClient.get<IApiResponse<{ post: IBlogPost; comments: IComment[] }>>(
      `/posts/${slug}`
    );
    if (!res.data.data) throw new Error('No data');
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractErrorMessage(err));
  }
});

export const fetchPostRecommendations = createAsyncThunk<
  IBlogRecommendations,
  string,
  { rejectValue: string }
>('blog/fetchPostRecommendations', async (slug, { rejectWithValue }) => {
  try {
    const res = await axiosClient.get<IApiResponse<IBlogRecommendations>>(
      `/posts/${slug}/recommendations`,
    );
    if (!res.data.data) throw new Error('No data');
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractErrorMessage(err));
  }
});

export const createNewPost = createAsyncThunk<IBlogPost, ICreatePostRequest, { rejectValue: string }>(
  'blog/createNewPost',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post<IApiResponse<IBlogPost>>('/posts', payload);
      if (!res.data.data) throw new Error('No data');
      return res.data.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err));
    }
  }
);

export const submitComment = createAsyncThunk<
  IComment,
  { postId: string; payload: ICommentPayload },
  { rejectValue: string }
>('blog/submitComment', async ({ postId, payload }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.post<IApiResponse<IComment>>(`/posts/${postId}/comments`, payload);
    if (!res.data.data) throw new Error('No data');
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractErrorMessage(err));
  }
});

export const voteOnPost = createAsyncThunk<
  VoteResult,
  { postId: string } & VotePayload,
  { rejectValue: string }
>('blog/votePost', async ({ postId, upDelta, downDelta }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.post<IApiResponse<VoteResult>>(`/posts/${postId}/vote`, {
      upDelta,
      downDelta,
    });
    if (!res.data.data) throw new Error('No data');
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractErrorMessage(err));
  }
});

export const voteOnComment = createAsyncThunk<
  VoteResult,
  { commentId: string } & VotePayload,
  { rejectValue: string }
>('blog/voteComment', async ({ commentId, upDelta, downDelta }, { rejectWithValue }) => {
  try {
    const res = await axiosClient.post<IApiResponse<VoteResult>>(
      `/posts/comments/${commentId}/vote`,
      { upDelta, downDelta }
    );
    if (!res.data.data) throw new Error('No data');
    return res.data.data;
  } catch (err) {
    return rejectWithValue(extractErrorMessage(err));
  }
});
