import type { Metadata } from 'next';
import { Istok_Web } from 'next/font/google';
import { SideBar } from '@/app/components/side-bar';
import layoutStyles from '@/app/page.module.css';
import { requireAuth } from '@/lib/auth/require-auth';
import { NewRecipeForm } from './new-recipe-form';
import styles from './new-recipe.module.css';
import { fetchDirectories, type DirectoryLists } from '../directories';

const istok = Istok_Web({ subsets: ['latin', 'cyrillic'], weight: ['400', '700'] });

export const metadata: Metadata = {
  title: 'Создание рецепта',
};

export default async function NewRecipePage() {
  await requireAuth('/recipes/new');
  const directories: DirectoryLists = await fetchDirectories();

  return (
    <div className={`${layoutStyles.page} ${istok.className}`}>
      <SideBar />
      <main className={`${layoutStyles.content} ${styles.content}`}>
        <header className={styles.header}>
          <h1 className={styles.title}>Создание рецепта</h1>
        </header>
        <NewRecipeForm directories={directories} />
      </main>
    </div>
  );
}
