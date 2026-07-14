import type { Request, Response, NextFunction } from 'express';
import { validate, parse, type InitDataParsed } from '@tma.js/init-data-node';
import jwt from 'jsonwebtoken';
import type { TelegramUser } from '@cfx/shared';

const botToken = process.env.TELEGRAM_BOT_TOKEN ?? '';
const jwtSecret = process.env.JWT_SECRET ?? 'dev-secret-change-me';

export interface AuthenticatedRequest extends Request {
  telegramInitData?: InitDataParsed;
  telegramUser?: TelegramUser;
  sessionToken?: string;
}

export function telegramAuthMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const [authType, authData = ''] = (req.header('authorization') ?? '').split(' ');

  if (authType !== 'tma' || !authData) {
    res.status(401).json({ error: 'Missing Telegram init data' });
    return;
  }

  if (!botToken) {
    res.status(503).json({ error: 'TELEGRAM_BOT_TOKEN is not configured' });
    return;
  }

  try {
    validate(authData, botToken, { expiresIn: 3600 });
    const initData = parse(authData);
    req.telegramInitData = initData;
    req.telegramUser = initData.user as TelegramUser | undefined;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid Telegram init data' });
  }
}

export function optionalTelegramAuthMiddleware(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  const [authType, authData = ''] = (req.header('authorization') ?? '').split(' ');

  if (authType === 'tma' && authData && botToken) {
    try {
      validate(authData, botToken, { expiresIn: 3600 });
      const initData = parse(authData);
      req.telegramInitData = initData;
      req.telegramUser = initData.user as TelegramUser | undefined;
    } catch {
      // ignore invalid init data for optional auth
    }
  }

  next();
}

export function createSessionToken(payload: {
  telegramUserId?: number;
  walletAddress?: string;
}): string {
  return jwt.sign(payload, jwtSecret, { expiresIn: '7d' });
}

export function verifySessionToken(token: string): {
  telegramUserId?: number;
  walletAddress?: string;
} | null {
  try {
    return jwt.verify(token, jwtSecret) as {
      telegramUserId?: number;
      walletAddress?: string;
    };
  } catch {
    return null;
  }
}

export function sessionAuthMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const [authType, token = ''] = (req.header('authorization') ?? '').split(' ');

  if (authType !== 'Bearer' || !token) {
    res.status(401).json({ error: 'Missing session token' });
    return;
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid session token' });
    return;
  }

  req.sessionToken = token;
  req.telegramUser = payload.telegramUserId
    ? { id: payload.telegramUserId, first_name: '' }
    : undefined;
  next();
}
