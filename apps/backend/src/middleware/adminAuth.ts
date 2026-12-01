import { NextFunction, Request, Response } from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const ACCESS_COOKIE = 'admin_access';
const ACCESS_TTL_SECONDS = 15 * 60;
type AdminRequest = Request & { admin?: { subject: string } };

export const signAccessToken = (subject: string): string => {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new Error('JWT_ACCESS_SECRET is not configured');
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ sub: subject, exp: Math.floor(Date.now() / 1000) + ACCESS_TTL_SECONDS })).toString('base64url');
  const input = `${header}.${payload}`;
  return `${input}.${createHmac('sha256', secret).update(input).digest('base64url')}`;
};
export const verifyAccessToken = (token: string): { sub: string } | null => {
  try {
    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret) return null;
    const [header, payload, signature] = token.split('.');
    if (!header || !payload || !signature) return null;
    const input = `${header}.${payload}`;
    const expected = createHmac('sha256', secret).update(input).digest();
    const actual = Buffer.from(signature, 'base64url');
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { sub?: string; exp?: number };
    return claims.sub && claims.exp && claims.exp > Date.now() / 1000 ? { sub: claims.sub } : null;
  } catch { return null; }
};
export const requireAdmin = (req: AdminRequest, res: Response, next: NextFunction): void => {
  const claims = verifyAccessToken(req.cookies?.[ACCESS_COOKIE] ?? '');
  if (!claims || claims.sub !== process.env.ADMIN_USERNAME) {
    res.status(401).json({ success: false, message: 'Authentication required' }); return;
  }
  req.admin = { subject: claims.sub }; next();
};
export const accessCookieOptions = () => ({ httpOnly: true, secure: process.env.NODE_ENV === 'production',
  sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax', path: '/api', maxAge: ACCESS_TTL_SECONDS * 1000 });
