import mongoose, { Schema } from 'mongoose';

const AdminSessionSchema = new Schema({
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
}, { timestamps: true });

export const AdminSessionModel = mongoose.model('AdminSession', AdminSessionSchema);
