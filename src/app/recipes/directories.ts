import { API_BASE } from '@/lib/api';
import type {
  RecipeCategorySummary,
  RecipeIngredientSummary,
  RecipeTagSummary,
} from '@/types/recipes';

export interface DirectoryLists {
  categories: RecipeCategorySummary[];
  tags: RecipeTagSummary[];
  ingredients: RecipeIngredientSummary[];
}

export async function fetchDirectories(): Promise<DirectoryLists> {
  try {
    const [categoriesRes, tagsRes, ingredientsRes] = await Promise.all([
      fetch(`${API_BASE}/v1/directories/categories`, { cache: 'no-store' }),
      fetch(`${API_BASE}/v1/directories/tags`, { cache: 'no-store' }),
      fetch(`${API_BASE}/v1/directories/ingredients`, { cache: 'no-store' }),
    ]);

    if (!categoriesRes.ok || !tagsRes.ok || !ingredientsRes.ok) {
      console.error('Failed to load directories', {
        categories: categoriesRes.status,
        tags: tagsRes.status,
        ingredients: ingredientsRes.status,
      });
      return { categories: [], tags: [], ingredients: [] };
    }

    const [categoriesJson, tagsJson, ingredientsJson] = await Promise.all([
      categoriesRes.json() as Promise<{ data?: RecipeCategorySummary[] }>,
      tagsRes.json() as Promise<{ data?: RecipeTagSummary[] }>,
      ingredientsRes.json() as Promise<{ data?: RecipeIngredientSummary[] }>,
    ]);

    return {
      categories: categoriesJson.data ?? [],
      tags: tagsJson.data ?? [],
      ingredients: ingredientsJson.data ?? [],
    };
  } catch (error) {
    console.error('Failed to load directories', error);
    return { categories: [], tags: [], ingredients: [] };
  }
}
