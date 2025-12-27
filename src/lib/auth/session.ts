import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME } from '@/lib/auth/cookie-name';

export async function getSessionToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(SESSION_COOKIE_NAME)?.value;
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();

  store.delete(SESSION_COOKIE_NAME);
}

export async function createSessionCookie(token: string): Promise<void> {
  const store = await cookies();
  
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    // secure: process.env.NODE_ENV === 'production',
  });
}
