import mongoose, { Document, Schema } from 'mongoose';

export interface IComment extends Document {
  postId: mongoose.Types.ObjectId;
  parentId?: mongoose.Types.ObjectId | null;
  authorName: string;
  authorPhone: string;
  content: string;
  upvotes: number;
  downvotes: number;
  createdAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    parentId: { type: Schema.Types.ObjectId, ref: 'Comment', default: null, index: true },
    authorName: { type: String, required: true, trim: true, maxlength: 80 },
    authorPhone: { type: String, required: true, trim: true, maxlength: 20 },
    content: { type: String, required: true, trim: true, maxlength: 2000 },
    upvotes: { type: Number, default: 0 },
    downvotes: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const CommentModel = mongoose.model<IComment>('Comment', CommentSchema);