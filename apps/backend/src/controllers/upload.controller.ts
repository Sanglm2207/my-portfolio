import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { Request, Response } from 'express';
import multer from 'multer';

const uploadDir = path.join(process.cwd(), 'apps/backend/public/uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDir),
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${randomUUID()}${extension}`);
  },
});

const thumbnailUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype)) {
      callback(new Error('Thumbnail must be a JPG, PNG, WebP, or GIF image'));
      return;
    }
    callback(null, true);
  },
}).single('thumbnail');

export const uploadThumbnail = (req: Request, res: Response): void => {
  thumbnailUpload(req, res, (error) => {
    if (error) {
      res.status(400).json({ success: false, message: error instanceof Error ? error.message : 'Unable to upload thumbnail' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ success: false, message: 'Please select a thumbnail image' });
      return;
    }

    const baseUrl = (process.env.UPLOAD_PUBLIC_URL || 'https://my-portfolio-4beb.onrender.com/public').replace(/\/$/, '');
    res.status(201).json({
      success: true,
      message: 'Thumbnail uploaded successfully',
      data: { url: `${baseUrl}/uploads/${req.file.filename}` },
    });
  });
};
