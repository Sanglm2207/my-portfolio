import 'dotenv/config';
import express, { Application, Request, Response } from 'express';
import path from 'node:path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db';
import apiRoutes from './routes';
import { getDynamicSitemap } from './controllers/seo.controller';

const app: Application = express();
const PORT = Number(process.env.PORT || 5000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  process.env.ADMIN_URL || 'http://localhost:5174',
  ...(process.env.NODE_ENV === 'production' ? [] : [
    'http://localhost:5173', 'http://localhost:5174',
    'http://127.0.0.1:5173', 'http://127.0.0.1:5174',
  ]),
];

// Middlewares
app.use(
  cors({
    origin: [...new Set(allowedOrigins)],
    credentials: true, // Bắt buộc để nhận/gửi cookie từ Frontend
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser(process.env.COOKIE_SECRET));

app.use('/public', express.static(path.join(process.cwd(), 'apps/backend/public')));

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
  const onListening = (): void => {
    console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  };
  if (IS_PRODUCTION) app.listen(PORT, '0.0.0.0', onListening);
  else app.listen(PORT, onListening);
};

startServer();
