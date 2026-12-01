import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { axiosClient, getApiError } from '../../api/axiosClient';

type AuthState = { status: 'checking' | 'authenticated' | 'unauthenticated'; username: string | null; submitting: boolean; error: string | null };
const initialState: AuthState = { status: 'checking', username: null, submitting: false, error: null };

export const checkSession = createAsyncThunk('auth/checkSession', async () => {
  const response = await axiosClient.get('/auth/me');
  return response.data.data.username as string;
});
export const login = createAsyncThunk<string, { username: string; password: string }, { rejectValue: string }>(
  'auth/login', async (credentials, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post('/auth/login', credentials);
      return response.data.data.username as string;
    } catch (error) { return rejectWithValue(getApiError(error)); }
  },
);
export const logout = createAsyncThunk('auth/logout', async () => {
  await axiosClient.post('/auth/logout');
});

const authSlice = createSlice({
  name: 'auth', initialState,
  reducers: {
    sessionExpired(state) { state.status = 'unauthenticated'; state.username = null; state.submitting = false; },
  },
  extraReducers(builder) {
    builder
      .addCase(checkSession.fulfilled, (state, action) => { state.status = 'authenticated'; state.username = action.payload; })
      .addCase(checkSession.rejected, (state) => { state.status = 'unauthenticated'; state.username = null; })
      .addCase(login.pending, (state) => { state.submitting = true; state.error = null; })
      .addCase(login.fulfilled, (state, action) => { state.status = 'authenticated'; state.username = action.payload; state.submitting = false; })
      .addCase(login.rejected, (state, action) => { state.submitting = false; state.error = action.payload ?? 'Không thể đăng nhập.'; })
      .addCase(logout.fulfilled, (state) => { state.status = 'unauthenticated'; state.username = null; })
      .addCase(logout.rejected, (state) => { state.status = 'unauthenticated'; state.username = null; });
  },
});

export const { sessionExpired } = authSlice.actions;
export default authSlice.reducer;
