export type PostStatus = 'published' | 'hidden' | 'deleted';

export type AdminPost = {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  thumbnail: string;
  author: string;
  tags: string[];
  status: PostStatus;
  views: number;
  readingTime: number;
  updatedAt: string;
};

export type PostInput = Pick<
  AdminPost,
  'title' | 'slug' | 'summary' | 'content' | 'author' | 'tags'
>;

export type BlogState = {
  posts: AdminPost[];
  currentPost: AdminPost | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
};
