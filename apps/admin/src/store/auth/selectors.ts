import type { RootState } from '../index';

export const selectAuthState = (state: RootState) => state.auth;
export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectAuthUsername = (state: RootState) => state.auth.username;
