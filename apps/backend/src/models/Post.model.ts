import mongoose, { Schema, Document } from 'mongoose';

export interface IPostDocument extends Document {
  title: string;
  slug: string;
  summary: string;
  content: string;
  tags: string[];
  readingTime: number;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPostDocument>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    summary: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    tags: [{ type: String, trim: true }],
    readingTime: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const PostModel = mongoose.model<IPostDocument>('Post', PostSchema);