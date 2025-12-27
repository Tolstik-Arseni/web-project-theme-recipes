import { redirect } from 'next/navigation';
import type { RecipeSummary } from '@/types/recipes'
import { API_BASE } from '@/lib/api';
import styles from '../page.module.css'
import { SideBar } from '../components/side-bar';
import { RecipeGrid } from '../components/home/recipe-grid';
import { getSessionToken } from '@/lib/auth/session'; // путь подправь под свой

async function fetchFavorites(): Promise<RecipeSummary[]> {
  const token = await getSessionToken();

  // если токена нет – сразу кидаем 401, чтобы ниже сработал redirect
  if (!token) { throw new Error('401'); }

  // так как это среверный компонент, то необходимо взять куку 
  // с браузера для ее прокидывания далее

  const response = await fetch(`${API_BASE}/v1/profile/favorites`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    console.error('Failed to load recipes', response.statusText);

    throw new Error(response.status.toString());
  }

  const payload = (await response.json()) as { data?: RecipeSummary[] };
  return payload.data ?? [];
}

export default async function FavoritesPage() {
  let favoritesRecipes: RecipeSummary[] = [];

  try {
    favoritesRecipes = await fetchFavorites();
  } catch (error) {
    if (error instanceof Error && (error.message === '401' || error.message === '403')) {
      // перенаправляем пользователя в случае, если он не авторизован
      redirect('/auth/login?next=/favorites');
      // ?next позволяет Next.js запомнить, куда хотел пользователь,
      // и перенаправить пользователя после удачной авторизации обратно
    }
  }

  return (
    <div className={styles.page}>
      <SideBar />
      <main className={styles.content}>
        <header>
          <h1 className={styles.heroTitle}>Избранные рецепты</h1>
        </header>
        {favoritesRecipes.length > 0 ? (
          <RecipeGrid recipes={favoritesRecipes} />
        ) : (
          <div className={styles.emptyState}>
            <h3>У Вас пока нету избранных рецептов</h3>
            <p>Вы можете исправить эту ситуацию перейдя на главную страницу)</p>
          </div>
        )}
      </main>
    </div>
  );
}
