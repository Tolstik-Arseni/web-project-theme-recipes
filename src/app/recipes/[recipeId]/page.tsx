import type { Metadata } from 'next';
import { Istok_Web } from 'next/font/google';
import { notFound } from 'next/navigation';
import { SideBar } from '@/app/components/side-bar';
import layoutStyles from '@/app/page.module.css';
import formStyles from '@/app/recipes/new/new-recipe.module.css';
import styles from './recipe-details.module.css';
import { getSessionToken } from '@/lib/auth/session';
import { decodeToken, fetchFavoriteIds, fetchRecipeById } from '@/app/recipes/recipe-api';
import { RecipeDetailsClient } from './recipe-details.client';

const istok = Istok_Web({ subsets: ['latin', 'cyrillic'], weight: ['400', '700'] });

export const metadata: Metadata = {
  title: 'Просмотр рецепта',
};

interface RecipePageProps {
  params?: Promise<{ recipeId: string }>;
}

export default async function RecipeDetailsPage({ params }: RecipePageProps) {
  const resolvedParams = params ? await params : undefined;
  const recipeId = resolvedParams?.recipeId;

  if (!recipeId) { notFound(); }

  const token = await getSessionToken();
  const viewer = decodeToken(token);

  const recipe = await fetchRecipeById(recipeId, token);

  if (!recipe) { notFound(); }

  const isOwner = viewer && recipe.authorId === viewer.sub;
  const isAdmin = viewer?.role === 'ADMIN';
  const canFavorite = !isOwner;
  const favoriteIds = viewer && canFavorite && token ? await fetchFavoriteIds(token) : [];
  const isFavorite = viewer && canFavorite ? favoriteIds.includes(recipe.id) : false;

  return (
    <div className={`${layoutStyles.page} ${istok.className}`}>
      <SideBar />
      <main className={`${layoutStyles.content} ${formStyles.content} ${styles.content}`}>
        <header className={formStyles.header}>
          <h1 className={styles.title}>Просмотр рецепта</h1>
        </header>
        
        <RecipeDetailsClient
          recipe={recipe}
          isAdmin={isAdmin}
          canEdit={Boolean(isOwner || isAdmin)}
          canFavorite={canFavorite}
          isFavoriteInitial={isFavorite}
          isAuthenticated={Boolean(viewer)}
        />
      </main>
    </div>
  );
}
