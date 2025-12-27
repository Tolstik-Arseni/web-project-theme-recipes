import type { NextFunction, Request, Response } from 'express';
import { prisma } from '@/lib/prisma';
import { verifyToken, type TokenPayload } from '@/server/auth/jwt';
import { ApiError } from '@/server/http/errors/api-error';
import { appConfig } from '@/server/config/env';
import type { UserRole } from '@/modules/users/domain/value-objects/user-role';

interface RequestUser {
  id: string;
  email: string;
  username: string | null;
  role: UserRole;
}

function extractToken(req: Request): string | null {
  const header = req.header('authorization') ?? req.header('Authorization');

  if (header && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }

  const cookieToken = req.cookies?.[appConfig.sessionCookieName];
  return cookieToken ?? null;
}

async function resolveUser(req: Request): Promise<RequestUser | null> {
  const token = extractToken(req);

  if (!token) { return null; }

  let payload: TokenPayload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new ApiError(401, 'INVALID_TOKEN');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, username: true, role: true },
  });

  if (!user) { throw new ApiError(401, 'USER_NOT_FOUND'); }

  return {
    id: user.id,
    email: user.email,
    username: user.username,
    role: user.role as UserRole,
  };
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const user = await resolveUser(req);

    if (user) { req.user = user; }

    next();
  } catch (error) {
    next(error);
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const user = await resolveUser(req);

    if (!user) { throw new ApiError(401, 'UNAUTHORIZED'); }

    req.user = user;
    
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
      return;
    }

    next(new ApiError(401, 'INVALID_TOKEN'));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    next(new ApiError(401, 'UNAUTHORIZED'));
    return;
  }

  if (req.user.role !== 'ADMIN') {
    next(new ApiError(403, 'FORBIDDEN'));
    return;
  }

  next();
}
