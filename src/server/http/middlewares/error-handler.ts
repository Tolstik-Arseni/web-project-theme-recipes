import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '@/server/http/errors/api-error';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }

  console.error(err);
  return res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
}
