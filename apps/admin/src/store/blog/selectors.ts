import type { RootState } from '../index';

export const selectBlogState = (state: RootState) => state.blog;
export const selectAdminPosts = (state: RootState) => state.blog.posts;
export const selectCurrentAdminPost = (state: RootState) => state.blog.currentPost;
