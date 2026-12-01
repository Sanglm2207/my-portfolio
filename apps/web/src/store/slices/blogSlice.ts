import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import { axiosClient } from '../../api/axiosClient';
import {
  IApiResponse,
  IBlogRecommendations,
  IBlogPost,
  IComment,
  ICommentPayload,
  ICreatePostRequest,
} from '@portfolio/shared';

export interface BlogState {
  posts: IBlogPost[];
  currentPost: IBlogPost | null;
  comments: IComment[];
  recommendations: IBlogRecommendations;
  recommendationsLoading: boolean;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

interface VoteResult {
  _id: string;
  upvotes: number;
  downvotes: number;
}

interface VotePayload {
  upDelta: number;
  downDelta: number;
}

const initialState: BlogState = {
  posts: [],
  currentPost: null,
  comments: [],
  recommendations: { related: [], popular: [] },
  recommendationsLoading: false,
  loading: false,
  submitting: false,
  error: null,
};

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
      .addCase(fetchPostRecommendations.pending, (state) => {
        state.recommendationsLoading = true;
        state.recommendations = { related: [], popular: [] };
      })
      .addCase(fetchPostRecommendations.fulfilled, (state, action) => {
        state.recommendationsLoading = false;
        state.recommendations = action.payload;
      })
      .addCase(fetchPostRecommendations.rejected, (state) => {
        state.recommendationsLoading = false;
        state.recommendations = { related: [], popular: [] };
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
        state.comments.push(action.payload);
      })
      .addCase(submitComment.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? null;
      })
      // Vote on post
      .addCase(voteOnPost.fulfilled, (state, action) => {
        if (state.currentPost && state.currentPost._id === action.payload._id) {
          state.currentPost.upvotes = action.payload.upvotes;
          state.currentPost.downvotes = action.payload.downvotes;
        }
      })
      // Vote on comment
      .addCase(voteOnComment.fulfilled, (state, action) => {
        const target = state.comments.find((c) => c._id === action.payload._id);
        if (target) {
          target.upvotes = action.payload.upvotes;
          target.downvotes = action.payload.downvotes;
        }
      });
  },
});

export const { clearBlogError } = blogSlice.actions;
export default blogSlice.reducer;
