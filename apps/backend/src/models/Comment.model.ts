import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICommentDocument extends Document {
  postId: Types.ObjectId;
  authorName: string;
  authorPhone: string;
  content: string;
  createdAt: Date;
}

const CommentSchema = new Schema<ICommentDocument>(
  {
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    authorName: { type: String, required: true, trim: true },
    authorPhone: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const CommentModel = mongoose.model<ICommentDocument>('Comment', CommentSchema);