import { createSlice } from '@reduxjs/toolkit';
import { fetchAdminCommenters } from './actions';
import type { CommenterState } from './types';

const initialState: CommenterState = {
  items: [],
  loading: false,
  error: null,
};

const commentersSlice = createSlice({
  name: 'commenters',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchAdminCommenters.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminCommenters.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAdminCommenters.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Không tải được danh sách người bình luận.';
      });
  },
});

export const commentersReducer = commentersSlice.reducer;
