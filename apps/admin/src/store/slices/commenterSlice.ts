import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { axiosClient, getApiError } from '../../api/axiosClient';

export type AdminCommenter = {
  authorName: string;
  authorPhone: string;
  commentCount: number;
  firstCommentAt: string;
  lastCommentAt: string;
};
type CommenterState = { items: AdminCommenter[]; loading: boolean; error: string | null };
const initialState: CommenterState = { items: [], loading: false, error: null };

export const fetchAdminCommenters = createAsyncThunk<AdminCommenter[], void, { rejectValue: string }>(
  'commenters/fetchAdminCommenters', async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get('/admin/commenters');
      return response.data.data as AdminCommenter[];
    } catch (error) { return rejectWithValue(getApiError(error)); }
  },
);

const commenterSlice = createSlice({
  name: 'commenters', initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchAdminCommenters.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAdminCommenters.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(fetchAdminCommenters.rejected, (state, action) => { state.loading = false; state.error = action.payload ?? 'Không tải được danh sách người bình luận.'; });
  },
});

export default commenterSlice.reducer;
