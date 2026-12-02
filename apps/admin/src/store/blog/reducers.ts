import { createSlice } from '@reduxjs/toolkit';
import {
  fetchAdminPost,
  fetchAdminPosts,
  saveAdminPost,
  updateAdminPostStatus,
} from './actions';
import type { BlogState } from './types';

const initialState: BlogState = {
  posts: [],
  currentPost: null,
  loading: false,
  saving: false,
  error: null,
};

const blogSlice = createSlice({
  name: 'blog',
  initialState,
  reducers: {
    clearCurrentPost(state) {
      state.currentPost = null;
    },
    clearBlogError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchAdminPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.posts = action.payload;
      })
      .addCase(fetchAdminPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Không tải được danh sách bài viết.';
      })
      .addCase(fetchAdminPost.pending, (state) => {
        state.loading = true;
        state.currentPost = null;
        state.error = null;
      })
      .addCase(fetchAdminPost.fulfilled, (state, action) => {
        state.loading = false;
        state.currentPost = action.payload;
      })
      .addCase(fetchAdminPost.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Không tải được bài viết.';
      })
      .addCase(saveAdminPost.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(saveAdminPost.fulfilled, (state, action) => {
        state.saving = false;
        state.currentPost = action.payload;
      })
      .addCase(saveAdminPost.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? 'Không lưu được bài viết.';
      })
      .addCase(updateAdminPostStatus.fulfilled, (state, action) => {
        const index = state.posts.findIndex((post) => post._id === action.payload._id);
        if (index >= 0) state.posts[index] = action.payload;
      })
      .addCase(updateAdminPostStatus.rejected, (state, action) => {
        state.error = action.payload ?? 'Không cập nhật được trạng thái bài viết.';
      });
  },
});

export const { clearCurrentPost, clearBlogError } = blogSlice.actions;
export const blogReducer = blogSlice.reducer;
