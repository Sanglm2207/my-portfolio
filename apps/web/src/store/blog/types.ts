import type {
  IBlogPost,
  IBlogRecommendations,
  IComment,
} from '@portfolio/shared';

export interface BlogState {
  posts: IBlogPost[];
  currentPost: IBlogPost | null;
  comments: IComment[];
  recommendations: IBlogRecommendations;
  recommendationsLoading: boolean;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

export interface VoteResult {
  _id: string;
  upvotes: number;
  downvotes: number;
}

export interface VotePayload {
  upDelta: number;
  downDelta: number;
}
