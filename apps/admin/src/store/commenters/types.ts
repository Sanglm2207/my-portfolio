export type AdminCommenter = {
  authorName: string;
  authorPhone: string;
  commentCount: number;
  firstCommentAt: string;
  lastCommentAt: string;
};

export type CommenterState = {
  items: AdminCommenter[];
  loading: boolean;
  error: string | null;
};
