export interface IContactRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface IComment {
  _id: string;
  postId: string;
  parentId?: string | null;
  authorName: string;
  maskedPhone: string;
  content: string;
  upvotes: number;
  downvotes: number;
  createdAt: string;
}

export interface ICommentPayload {
  authorName?: string;
  authorPhone?: string;
  content: string;
  parentId?: string | null;
}

export interface ICreatePostRequest {
  title: string;
  slug: string;
  author: string;
  summary: string;
  content: string;
  thumbnail?: string;
  tags: string[];
}

export interface IBlogPost {
  _id: string;
  title: string;
  slug: string;
  author: string;
  summary: string;
  content: string;
  thumbnail?: string;
  tags: string[];
  readingTime: number;
  views: number;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  updatedAt: string;
}

export type IBlogRecommendationPost = Pick<
  IBlogPost,
  '_id' | 'title' | 'slug' | 'author' | 'summary' | 'tags' | 'readingTime' | 'views' | 'upvotes' | 'downvotes' | 'createdAt'
>;

export interface IBlogRecommendations {
  related: IBlogRecommendationPost[];
  popular: IBlogRecommendationPost[];
}

export interface IApiResponse<T = null> {
  success: boolean;
  message: string;
  data?: T;
}

export * from './types/blog.types';
