import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { API_BASE } from '@/lib/api';
import { SESSION_COOKIE_NAME } from '@/lib/auth/cookie-name';

export interface AuthContext<TProfile = unknown> {
  token: string;
  profile: TProfile;
}

export async function requireAuth<TProfile = unknown>(nextPath?: string): Promise<AuthContext<TProfile>> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const redirectTo = nextPath ? `/auth/login?next=${encodeURIComponent(nextPath)}` : '/auth/login';

  if (!token) {
    redirect(redirectTo);
  }

  try {
    const response = await fetch(`${API_BASE}/v1/profile`, {
      headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`Profile request failed: ${response.status}`);
    }

    const payload = (await response.json()) as { data: TProfile };

    return {
      token,
      profile: payload.data,
    };
  } catch (error) {
    console.error('Failed to verify auth session', error);
    redirect(redirectTo);
  }
}
