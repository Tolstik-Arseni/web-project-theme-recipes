const SESSION_COOKIE_NAME =
  process.env.SESSION_COOKIE_NAME ??
  process.env.NEXT_PUBLIC_SESSION_COOKIE_NAME ??
  'recipe-hub-session';

export { SESSION_COOKIE_NAME };
