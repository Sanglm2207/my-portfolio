import { createSlice } from '@reduxjs/toolkit';
import {
  createNewPost,
  fetchPostDetail,
  fetchPostRecommendations,
  fetchPosts,
  submitComment,
  voteOnComment,
  voteOnPost,
} from './actions';
import type { BlogState } from './types';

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
      .addCase(voteOnPost.fulfilled, (state, action) => {
        if (state.currentPost && state.currentPost._id === action.payload._id) {
          state.currentPost.upvotes = action.payload.upvotes;
          state.currentPost.downvotes = action.payload.downvotes;
        }
      })
      .addCase(voteOnComment.fulfilled, (state, action) => {
        const target = state.comments.find((comment) => comment._id === action.payload._id);
        if (target) {
          target.upvotes = action.payload.upvotes;
          target.downvotes = action.payload.downvotes;
        }
      });
  },
});

export const { clearBlogError } = blogSlice.actions;
export const blogReducer = blogSlice.reducer;
