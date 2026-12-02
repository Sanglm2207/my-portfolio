import type { RootState } from '../index';

export const selectBlogState = (state: RootState) => state.blog;
export const selectBlogPosts = (state: RootState) => state.blog.posts;
export const selectCurrentPost = (state: RootState) => state.blog.currentPost;
export const selectBlogComments = (state: RootState) => state.blog.comments;
export const selectBlogRecommendations = (state: RootState) => state.blog.recommendations;
