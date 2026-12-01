import { Request, Response } from 'express';
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { AdminSessionModel } from '../models/AdminSession.model';
import { accessCookieOptions, ACCESS_COOKIE, signAccessToken } from '../middleware/adminAuth';

const scrypt = promisify(scryptCallback);
const REFRESH_COOKIE = 'admin_refresh';
const hash = (value: string): string => createHash('sha256').update(value).digest('hex');
const refreshCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
  path: '/api/auth',
  maxAge: 30 * 24 * 60 * 60 * 1000,
});
const clearCookieOptions = (path: string) => ({
  path,
  secure: process.env.NODE_ENV === 'production',
  sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
});

const issueSession = async (res: Response): Promise<void> => {
  const refreshToken = randomBytes(48).toString('base64url');
  await AdminSessionModel.create({ tokenHash: hash(refreshToken), expiresAt: new Date(Date.now() + 30 * 86400000) });
  res.cookie(ACCESS_COOKIE, signAccessToken(process.env.ADMIN_USERNAME!), accessCookieOptions());
  res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions());
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body ?? {};
  const expectedUser = process.env.ADMIN_USERNAME ?? '';
  const salt = process.env.ADMIN_PASSWORD_SALT ?? '';
  const storedHash = process.env.ADMIN_PASSWORD_HASH ?? '';
  if (!expectedUser || !salt || !storedHash || typeof username !== 'string' || typeof password !== 'string') {
    res.status(401).json({ success: false, message: 'Invalid username or password' });
    return;
  }

  const candidate = await scrypt(password, salt, 64) as Buffer;
  const expected = Buffer.from(storedHash, 'hex');
  const valid = candidate.length === expected.length && timingSafeEqual(candidate, expected);
  if (username !== expectedUser || !valid) {
    res.status(401).json({ success: false, message: 'Invalid username or password' });
    return;
  }

  await issueSession(res);
  res.json({ success: true, data: { username } });
};

export const refreshSession = async (req: Request, res: Response): Promise<void> => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (typeof token !== 'string') {
    res.status(401).json({ success: false, message: 'Refresh token required' });
    return;
  }

  const session = await AdminSessionModel.findOneAndDelete({ tokenHash: hash(token), expiresAt: { $gt: new Date() } });
  if (!session) {
    res.clearCookie(ACCESS_COOKIE, clearCookieOptions('/api'));
    res.clearCookie(REFRESH_COOKIE, clearCookieOptions('/api/auth'));
    res.status(401).json({ success: false, message: 'Session expired' });
    return;
  }

  await issueSession(res);
  res.json({ success: true });
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (typeof token === 'string') await AdminSessionModel.deleteOne({ tokenHash: hash(token) });
  res.clearCookie(ACCESS_COOKIE, clearCookieOptions('/api'));
  res.clearCookie(REFRESH_COOKIE, clearCookieOptions('/api/auth'));
  res.json({ success: true });
};

export const currentAdmin = (_req: Request, res: Response): void => {
  res.json({ success: true, data: { username: process.env.ADMIN_USERNAME } });
};
