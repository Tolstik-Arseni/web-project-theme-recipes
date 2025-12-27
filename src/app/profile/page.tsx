import type { Metadata } from 'next';
import type { RecipeSummary } from '@/types/recipes';
import { requireAuth } from '@/lib/auth/require-auth';
import { getApiUrl } from '@/lib/api';
import { SideBar } from '@/app/components/side-bar';
import styles from './profile.module.css';
import { ProfileClient } from './profile.client';

type UserRole = 'ADMIN' | 'USER';

type ProfilePayload = {
  id: string;
  email: string;
  username: string | null;
  role: UserRole;
  recipes: RecipeSummary[];
  favorites: RecipeSummary[];
};

type AdminCategory = { id: string; name: string; slug: string; recipes: number };
type AdminTag = { id: string; name: string; usage: number };
type AdminIngredient = { id: string; name: string; usage: number };
type AdminUser = {
  id: string;
  email: string;
  username: string | null;
  role: UserRole;
  recipes: number;
  favorites: number;
};

type AdminData = {
  pending: RecipeSummary[];
  categories: AdminCategory[];
  tags: AdminTag[];
  ingredients: AdminIngredient[];
  users: AdminUser[];
};

export const metadata: Metadata = {
  title: 'Профиль | KursachFood',
};

async function fetchWithAuth<T>(path: string, token: string): Promise<T | null> {
  try {
    const response = await fetch(getApiUrl(path), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('Failed to load admin resource', path, response.status);
      return null;
    }

    const payload = (await response.json()) as { data?: T };
    return payload.data ?? null;
  } catch (error) {
    console.error('Failed to load admin resource', path, error);
    return null;
  }
}

export default async function ProfilePage() {
  const { profile, token } = await requireAuth<ProfilePayload>('/profile');
  const isAdmin = profile.role === 'ADMIN';

  let adminData: AdminData | null = null;

  if (isAdmin) {
    const [pending, categories, ingredients, tags, users] = await Promise.all([
      fetchWithAuth<RecipeSummary[]>('/v1/admin/verifications', token),
      fetchWithAuth<AdminCategory[]>('/v1/admin/categories', token),
      fetchWithAuth<AdminIngredient[]>('/v1/admin/ingredients', token),
      fetchWithAuth<AdminTag[]>('/v1/admin/tags', token),
      fetchWithAuth<AdminUser[]>('/v1/admin/users', token),
    ]);

    adminData = {
      pending: pending ?? [],
      categories: categories ?? [],
      ingredients: ingredients ?? [],
      tags: tags ?? [],
      users: users ?? [],
    };
  }

  return (
    <div className={styles.page}>
      <SideBar />
      <main className={styles.content}>
        <ProfileClient profile={profile} adminData={adminData ?? undefined} />
      </main>
    </div>
  );
}
