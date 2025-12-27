import type { Metadata } from 'next';
import { Istok_Web } from 'next/font/google';
import { notFound, redirect } from 'next/navigation';
import { SideBar } from '@/app/components/side-bar';
import layoutStyles from '@/app/page.module.css';
import formStyles from '@/app/recipes/new/new-recipe.module.css';
import { NewRecipeForm } from '@/app/recipes/new/new-recipe-form';
import { fetchDirectories } from '@/app/recipes/directories';
import { decodeToken, fetchRecipeById } from '@/app/recipes/recipe-api';
import { requireAuth } from '@/lib/auth/require-auth';

const istok = Istok_Web({ subsets: ['latin', 'cyrillic'], weight: ['400', '700'] });

export const metadata: Metadata = {
  title: 'Редактирование рецепта',
};

interface EditRecipePageProps {
  params: { recipeId: string } | Promise<{ recipeId: string }>;
}

export default async function EditRecipePage({ params }: EditRecipePageProps) {
  const resolvedParams = 'then' in params ? await params : params;
  const recipeId = resolvedParams.recipeId;

  const { token } = await requireAuth(`/recipes/${recipeId}/edit`);

  const [recipe, directories] = await Promise.all([
    fetchRecipeById(recipeId, token),
    fetchDirectories(),
  ]);

  if (!recipe) { notFound(); }

  const viewer = decodeToken(token);

  if (viewer && viewer.role !== 'ADMIN' && recipe.authorId !== viewer.sub) {
    redirect(`/recipes/${recipeId}`);
  }

  return (
    <div className={`${layoutStyles.page} ${istok.className}`}>
      <SideBar />
      <main className={`${layoutStyles.content} ${formStyles.content}`}>
        <header className={formStyles.header}>
          <h1 className={formStyles.title}>Редактирование рецепта</h1>
        </header>
        <NewRecipeForm
          directories={directories}
          mode="edit"
          recipeId={recipe.id}
          initialRecipe={recipe}
        />
      </main>
    </div>
  );
}
