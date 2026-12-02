import type { RootState } from '../index';

export const selectCommentersState = (state: RootState) => state.commenters;
export const selectAdminCommenters = (state: RootState) => state.commenters.items;
