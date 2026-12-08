import mongoose, { Schema, Document } from 'mongoose';

export interface IPostDocument extends Document {
  title: string;
  slug: string;
  summary: string;
  content: string;
  thumbnail: string;
  author: string;
  views: number;
  tags: string[];
  readingTime: number;
  upvotes: number;
  downvotes: number;
  status: 'published' | 'hidden' | 'deleted';
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPostDocument>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    summary: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    thumbnail: { type: String, default: '', trim: true },
    author: { type: String, default: 'Kai Dev', trim: true },
    views: { type: Number, default: 0 },
    tags: [{ type: String, trim: true }],
    readingTime: { type: Number, default: 1 },
    upvotes: { type: Number, default: 0 },
    downvotes: { type: Number, default: 0 },
    status: { type: String, enum: ['published', 'hidden', 'deleted'], default: 'published', index: true },
  },
  { timestamps: true }
);

export const PostModel = mongoose.model<IPostDocument>('Post', PostSchema);
