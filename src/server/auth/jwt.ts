import { createHmac, timingSafeEqual } from 'node:crypto';
import { appConfig } from '@/server/config/env';

export interface TokenPayload {
  sub: string;
  role: string;
  exp?: number;
}

const JWT_HEADER = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');

function parseExpiresIn(value: string): number {
  const match = value.match(/^(\d+)([smhd])$/i);

  if (!match) {
    return 7 * 24 * 60 * 60; // по дефолту 7 дней
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();

  switch (unit) {
    case 's':
      return amount;
    case 'm':
      return amount * 60;
    case 'h':
      return amount * 60 * 60;
    case 'd':
      return amount * 24 * 60 * 60;
    default:
      return 7 * 24 * 60 * 60;
  }
}

function hmac(data: string): string {
  return createHmac('sha256', appConfig.jwtSecret).update(data).digest('base64url');
}

export function signToken(payload: TokenPayload, expiresIn = appConfig.jwtExpiresIn): string {
  const expSeconds = parseExpiresIn(expiresIn);

  const exp = Math.floor(Date.now() / 1000) + expSeconds;

  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');

  const unsigned = `${JWT_HEADER}.${body}`;
  const signature = hmac(unsigned); // подписываем веб-токен

  return `${unsigned}.${signature}`;
}

export function verifyToken(token: string): TokenPayload {
  const parts = token.split('.');

  if (parts.length !== 3) { throw new Error('INVALID_TOKEN'); }

  const [headerPart, bodyPart, signature] = parts;
  const data = `${headerPart}.${bodyPart}`;

  // необходимо полученные данные (headerPart, bodyPart) зашифровать
  // нашим jwtSecret (go to line 68)
  const expected = hmac(data);

  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  // чтобы сверить с полученной подписью, формируемой также шифровкой headerPart и bodyPart
  // нашим jwtSecret; так проверяем, что цифровая подпись не подделана
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer) // защита от атак по времени
  ) {
    throw new Error('INVALID_SIGNATURE');
  }

  const payload = JSON.parse(Buffer.from(bodyPart, 'base64url').toString('utf8')) as TokenPayload;

  if (payload.exp && payload.exp <= Math.floor(Date.now() / 1000)) {
    throw new Error('TOKEN_EXPIRED');
  }

  return payload;
}
