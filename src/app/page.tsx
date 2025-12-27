import type { Metadata } from 'next';
import type {
  RecipeSummary,
  RecipeSort,
} from '@/types/recipes';
import { fetchDirectories } from './recipes/directories';
import styles from './page.module.css';
import { UserIcon } from './components/home/icons';
import { SideBar } from './components/side-bar';
import { SortControl } from './components/home/sort-control';
import { RecipeGrid } from './components/home/recipe-grid';
import { SearchForm } from './components/home/search-form';
import { FilterDrawer } from './components/home/filter-drawer';
import Link from 'next/link';
import { API_BASE } from '@/lib/api';

type NextSearchParams = Record<string, string | string[] | undefined>;

interface HomeSearchParams {
  search?: string;
  category?: string;
  sort?: RecipeSort;
  tagIds?: string[];
  ingredientIds?: string[];
}

async function fetchRecipes(params: HomeSearchParams): Promise<RecipeSummary[]> {
  try {
    const url = new URL(`${API_BASE}/v1/recipes`);

    if (params.search) {
      url.searchParams.set('search', params.search);
    }

    if (params.category) {
      url.searchParams.set('category', params.category);
    }

    if (params.sort && params.sort !== 'recent') {
      url.searchParams.set('sort', params.sort);
    }

    if (params.tagIds?.length) {
      url.searchParams.set('tags', params.tagIds.join(','));
    }

    if (params.ingredientIds?.length) {
      url.searchParams.set('ingredients', params.ingredientIds.join(','));
    }

    const response = await fetch(url.toString(), { cache: 'no-store' });

    if (!response.ok) {
      console.error('Failed to load recipes', response.statusText);
      return [];
    }

    const payload = (await response.json()) as { data?: RecipeSummary[] };
    return payload.data ?? [];
  } catch (error) {
    console.error('Failed to load recipes', error);
    return [];
  }
}

const normalizeQueryValue = (value?: string | string[] | null) => {
  if (!value) { return undefined; }

  return Array.isArray(value) ? value[0] : value;
};

const normalizeQueryList = (value?: string | string[] | null) => {
  if (!value) { return []; }

  const raw = Array.isArray(value) ? value : String(value).split(',');

  return Array.from(
    new Set(
      raw
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0),
    ),
  );
};

const isRecipeSort = (value?: string): value is RecipeSort =>
  value === 'popular' || value === 'recent' || value === 'time-asc' || value === 'time-desc';

function normalizeSearchParams(searchParams?: NextSearchParams): HomeSearchParams {
  const search = normalizeQueryValue(searchParams?.search)?.trim();
  const category = normalizeQueryValue(searchParams?.category)?.trim();
  const sortParam = normalizeQueryValue(searchParams?.sort);
  const sort = sortParam && isRecipeSort(sortParam) ? sortParam : undefined;
  const tagsRaw = searchParams ? searchParams['tags'] ?? searchParams['tag'] : undefined;
  const ingredientsRaw = searchParams ? searchParams['ingredients'] ?? searchParams['ingredient'] : undefined;
  const tagIds = normalizeQueryList(tagsRaw);
  const ingredientIds = normalizeQueryList(ingredientsRaw);

  return {
    search: search?.length ? search : undefined,
    category: category?.length ? category : undefined,
    sort,
    tagIds: tagIds.length > 0 ? tagIds : undefined,
    ingredientIds: ingredientIds.length > 0 ? ingredientIds : undefined,
  };
}

interface HomePageProps {
  searchParams?: Promise<NextSearchParams>;
}

export const metadata: Metadata = {
  title: 'KursachFood',
  description: 'Главная страница рецептов',
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const params = normalizeSearchParams(resolvedSearchParams);
  const [directories, recipes] = await Promise.all([fetchDirectories(), fetchRecipes(params)]);

  return (
    <div className={styles.page}>
      <SideBar />
      <main className={styles.content}>
        <header className={styles.header}>
          <div className={styles.searchRow}>
            <SearchForm search={params.search} />
            <Link href="/profile" className={styles.profileButton} aria-label="Мой аккаунт">
              <UserIcon />
            </Link>
          </div>
          <div className={styles.actionsRow}>
            <FilterDrawer
              categories={directories.categories}
              activeCategory={params.category}
              tags={directories.tags}
              activeTagIds={params.tagIds}
              ingredients={directories.ingredients}
              activeIngredientIds={params.ingredientIds}
            />
            <SortControl
              value={params.sort}
              className={styles.sortControl}
              pillsClassName={styles.sortPills}
              pillClassName={styles.sortPill}
              pillActiveClassName={styles.sortPillActive}
            />
          </div>
        </header>

        {recipes.length > 0 ? (
          <RecipeGrid recipes={recipes} />
        ) : (
          <div className={styles.emptyState}>
            <h3>Рецептов по запросу не найдено</h3>
            <p>Попробуйте изменить текст поиска или сбросить фильтры</p>
            <Link className={styles.emptyAction} href="/">Сбросить фильтры</Link>
          </div>
        )}
      </main>
    </div>
  );
}