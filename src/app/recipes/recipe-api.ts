import type { TokenPayload } from '@/server/auth/jwt';
import { verifyToken } from '@/server/auth/jwt';
import { API_BASE } from '@/lib/api';
import type { RecipeDetails, RecipeSummary } from '@/types/recipes';

export function decodeToken(token?: string | null): TokenPayload | null {
  if (!token) { return null; }

  try {
    return verifyToken(token);
  } catch (error) {
    console.error('Failed to decode token', error);
    return null;
  }
}

export async function fetchRecipeById(recipeId: string, token?: string): Promise<RecipeDetails | null> {
  try {
    const response = await fetch(`${API_BASE}/v1/recipes/${recipeId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      cache: 'no-store',
    });

    if (response.status === 404) { return null; }
    if (!response.ok) {
      console.error('Failed to load recipe details', response.status, await response.text().catch(() => ''));
      return null;
    }

    const payload = (await response.json().catch(() => null)) as { data?: RecipeDetails } | null;
    return payload?.data ?? null;
  } catch (error) {
    console.error('Failed to load recipe details', error);
    return null;
  }
}

export async function fetchFavoriteIds(token: string): Promise<string[]> {
  try {
    const response = await fetch(`${API_BASE}/v1/profile/favorites`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (!response.ok) { return []; }

    const payload = (await response.json().catch(() => null)) as { data?: RecipeSummary[] } | null;
    return payload?.data?.map((recipe) => recipe.id) ?? [];
  } catch (error) {
    console.error('Failed to load favorites', error);
    return [];
  }
}
