import type { Response } from 'express';

export const success = <T>(res: Response, data: T, status = 200) =>
  res.status(status).json({ data });

export const failure = (res: Response, status: number, error: string, details?: unknown) =>
  res.status(status).json({ error, details });
