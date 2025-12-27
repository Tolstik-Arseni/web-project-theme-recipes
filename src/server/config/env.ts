const DEFAULT_ORIGINS = ['http://localhost:3000'];

function parseOrigins(value?: string): string[] {
  if (!value) { return DEFAULT_ORIGINS; }

  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export const appConfig = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? 'development-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS),
  sessionCookieName: process.env.SESSION_COOKIE_NAME ?? 'recipe-hub-session',
};
