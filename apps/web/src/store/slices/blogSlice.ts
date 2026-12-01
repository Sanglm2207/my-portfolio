import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import { IApiResponse, IBlogPost, IComment, ICommentPayload, ICreatePostRequest } from '@portfolio/shared';
import { axiosClient } from '../../api/axiosClient';

interface BlogState {
  posts: IBlogPost[];
  currentPost: IBlogPost | null;
  comments: IComment[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: BlogState = {
  posts: [],
  currentPost: null,
  comments: [],
  loading: false,
  submitting: false,
  error: null,
};

const extractErrorMessage = (err: unknown): string => {
  const axiosErr = err as AxiosError<IApiResponse>;
  return axiosErr.response?.data?.message || 'Đã có lỗi xảy ra, vui lòng thử lại.';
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
    const res = await axiosClient.get<IApiResponse<{ post: IBlogPost; comments: IComment[] }>>(`/posts/${slug}`);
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

const blogSlice = createSlice({
  name: 'blog',
  initialState,
  reducers: {
    clearBlogError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all posts
      .addCase(fetchPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.posts = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? null;
      })
      // Fetch post detail
      .addCase(fetchPostDetail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPostDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.currentPost = action.payload.post;
        state.comments = action.payload.comments;
      })
      .addCase(fetchPostDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? null;
      })
      // Create post
      .addCase(createNewPost.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createNewPost.fulfilled, (state, action) => {
        state.submitting = false;
        state.posts.unshift(action.payload);
      })
      .addCase(createNewPost.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? null;
      })
      // Submit comment
      .addCase(submitComment.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(submitComment.fulfilled, (state, action) => {
        state.submitting = false;
        state.comments.unshift(action.payload);
      })
      .addCase(submitComment.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? null;
      });
  },
});

export const { clearBlogError } = blogSlice.actions;
export default blogSlice.reducer;