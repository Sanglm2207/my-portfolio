import 'dotenv/config';
import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db';
import apiRoutes from './routes';
import { getDynamicSitemap } from './controllers/seo.controller';

const app: Application = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true, // Bắt buộc để nhận/gửi cookie từ Frontend
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser(process.env.COOKIE_SECRET));

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Dynamic Sitemap cho Google Search Console
app.get('/sitemap.xml', getDynamicSitemap);

// API Routes
app.use('/api', apiRoutes);

// Start Server
const startServer = async (): Promise<void> => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  });
};

startServer();
