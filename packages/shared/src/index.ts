export interface IContactRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface IComment {
  _id?: string;
  postId: string;
  authorName: string;
  authorPhone: string;
  content: string;
  createdAt: string;
}

export interface ICommentPayload {
  content: string;
  authorName?: string;
  authorPhone?: string;
}

export interface ICreatePostRequest {
  title: string;
  slug: string;
  summary: string;
  content: string; // HTML string xuất từ Tiptap editor.getHTML()
  tags?: string[];
}

export interface IBlogPost {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  tags: string[];
  readingTime: number;
  createdAt: string;
  updatedAt?: string;
}

export interface IApiResponse<T = null> {
  success: boolean;
  message: string;
  data?: T;
}