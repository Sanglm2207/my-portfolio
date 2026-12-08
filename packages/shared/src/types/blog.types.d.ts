export interface PostDTO {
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
export interface CommentDTO {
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
export interface CreateCommentPayload {
    authorName?: string;
    authorPhone?: string;
    content: string;
    parentId?: string | null;
}
export type VoteDirection = 'up' | 'down';
