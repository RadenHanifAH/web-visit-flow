import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { UserAccount } from '../type';

export interface AuthRequest extends Request {
  user?: Omit<UserAccount, 'password'>;
}

const activeSessions = new Map<string, Omit<UserAccount, 'password'>>();

export function createSessionToken(user: UserAccount): string {
  const token = crypto.randomBytes(24).toString('hex');
  const { password: _pwd, ...safeUser } = user;
  activeSessions.set(token, safeUser);
  return token;
}

export function clearSessionToken(token?: string): void {
  if (token) {
    activeSessions.delete(token);
  }
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Akses ditolak. Silakan login terlebih dahulu.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const sessionUser = activeSessions.get(token);

  if (!sessionUser) {
    res.status(401).json({ message: 'Sesi tidak valid atau sudah berakhir. Silakan login ulang.' });
    return;
  }

  req.user = sessionUser;
  next();
}