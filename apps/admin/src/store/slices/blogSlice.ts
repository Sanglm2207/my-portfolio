import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { axiosClient, getApiError } from '../../api/axiosClient';

export type PostStatus = 'published' | 'hidden' | 'deleted';
export type AdminPost = {
  _id: string; title: string; slug: string; summary: string; content: string; author: string;
  tags: string[]; status: PostStatus; views: number; readingTime: number; updatedAt: string;
};
export type PostInput = Pick<AdminPost, 'title' | 'slug' | 'summary' | 'content' | 'author' | 'tags'>;
type BlogState = { posts: AdminPost[]; currentPost: AdminPost | null; loading: boolean; saving: boolean; error: string | null };
const initialState: BlogState = { posts: [], currentPost: null, loading: false, saving: false, error: null };

export const fetchAdminPosts = createAsyncThunk<AdminPost[], void, { rejectValue: string }>(
  'blog/fetchAdminPosts', async (_, { rejectWithValue }) => {
    try { const response = await axiosClient.get('/admin/posts'); return response.data.data as AdminPost[]; }
    catch (error) { return rejectWithValue(getApiError(error)); }
  },
);
export const fetchAdminPost = createAsyncThunk<AdminPost, string, { rejectValue: string }>(
  'blog/fetchAdminPost', async (id, { rejectWithValue }) => {
    try { const response = await axiosClient.get(`/admin/posts/${id}`); return response.data.data as AdminPost; }
    catch (error) { return rejectWithValue(getApiError(error)); }
  },
);
export const saveAdminPost = createAsyncThunk<AdminPost, { id?: string; post: PostInput }, { rejectValue: string }>(
  'blog/saveAdminPost', async ({ id, post }, { rejectWithValue }) => {
    try {
      const response = id ? await axiosClient.put(`/admin/posts/${id}`, post) : await axiosClient.post('/admin/posts', post);
      return response.data.data as AdminPost;
    } catch (error) { return rejectWithValue(getApiError(error)); }
  },
);
export const updateAdminPostStatus = createAsyncThunk<AdminPost, { id: string; status: PostStatus }, { rejectValue: string }>(
  'blog/updateAdminPostStatus', async ({ id, status }, { rejectWithValue }) => {
    try { const response = await axiosClient.patch(`/admin/posts/${id}/status`, { status }); return response.data.data as AdminPost; }
    catch (error) { return rejectWithValue(getApiError(error)); }
  },
);

const blogSlice = createSlice({
  name: 'blog', initialState,
  reducers: { clearCurrentPost(state) { state.currentPost = null; }, clearBlogError(state) { state.error = null; } },
  extraReducers(builder) {
    builder
      .addCase(fetchAdminPosts.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAdminPosts.fulfilled, (state, action) => { state.loading = false; state.posts = action.payload; })
      .addCase(fetchAdminPosts.rejected, (state, action) => { state.loading = false; state.error = action.payload ?? 'Không tải được danh sách bài viết.'; })
      .addCase(fetchAdminPost.pending, (state) => { state.loading = true; state.currentPost = null; state.error = null; })
      .addCase(fetchAdminPost.fulfilled, (state, action) => { state.loading = false; state.currentPost = action.payload; })
      .addCase(fetchAdminPost.rejected, (state, action) => { state.loading = false; state.error = action.payload ?? 'Không tải được bài viết.'; })
      .addCase(saveAdminPost.pending, (state) => { state.saving = true; state.error = null; })
      .addCase(saveAdminPost.fulfilled, (state, action) => { state.saving = false; state.currentPost = action.payload; })
      .addCase(saveAdminPost.rejected, (state, action) => { state.saving = false; state.error = action.payload ?? 'Không lưu được bài viết.'; })
      .addCase(updateAdminPostStatus.fulfilled, (state, action) => { const index = state.posts.findIndex((post) => post._id === action.payload._id); if (index >= 0) state.posts[index] = action.payload; })
      .addCase(updateAdminPostStatus.rejected, (state, action) => { state.error = action.payload ?? 'Không cập nhật được trạng thái bài viết.'; });
  },
});
export const { clearCurrentPost, clearBlogError } = blogSlice.actions;
export default blogSlice.reducer;
