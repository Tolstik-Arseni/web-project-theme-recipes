'use client';

import { useState, type MouseEvent } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { FilterIcon } from '@/app/components/home/icons';
import styles from '@/app/page.module.css';
import type { RecipeCategorySummary, RecipeTagSummary, RecipeIngredientSummary } from '@/types/recipes';

interface FilterDrawerProps {
  categories: RecipeCategorySummary[];
  tags: RecipeTagSummary[];
  ingredients: RecipeIngredientSummary[];
  activeCategory?: string;
  activeTagIds?: string[];
  activeIngredientIds?: string[];
}

export function FilterDrawer({
  categories,
  tags,
  ingredients,
  activeCategory,
  activeTagIds = [],
  activeIngredientIds = [],
}: FilterDrawerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [nextCategory, setNextCategory] = useState<string | null>(activeCategory ?? null);
  const [nextTags, setNextTags] = useState<string[]>(activeTagIds);
  const [nextIngredients, setNextIngredients] = useState<string[]>(activeIngredientIds);

  const toggle = () => {
    if (open) {
      setOpen(false);
    } else {
        // открываем и синхронизируем локальный стейт с активными фильтрами
        setNextCategory(activeCategory ?? null);
        setNextTags(activeTagIds);
        setNextIngredients(activeIngredientIds);
        setOpen(true);
      }
  };

  const close = () => setOpen(false);

  const reset = () => {
    setNextCategory(null);
    setNextTags([]);
    setNextIngredients([]);
  };

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      close();
    }
  };

  const toggleTag = (id: string) => {
    setNextTags((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]));
  };

  const toggleIngredient = (id: string) => {
    setNextIngredients((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]));
  };

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams?.toString());

    if (nextCategory) {
      params.set('category', nextCategory);
    } else {
      params.delete('category');
    }

    if (nextTags.length > 0) {
      params.set('tags', nextTags.join(','));
    } else {
      params.delete('tag');
      params.delete('tags');
    }

    if (nextIngredients.length > 0) {
      params.set('ingredients', nextIngredients.join(','));
    } else {
      params.delete('ingredient');
      params.delete('ingredients');
    }

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    close();
  };

  return (
    <div className={styles.filterDrawerRoot}>
      <button type="button" className={styles.filterButton} onClick={toggle}>
        <FilterIcon className={styles.filterIcon} />
        Фильтры
      </button>

      {open ? (
        <div className={styles.filterOverlay} role="dialog" aria-modal="true" onClick={handleOverlayClick}>
          <div className={styles.filterPanel}>
            <header className={styles.filterPanelHeader}>
              <div>
                <p className={styles.filterPanelTitle}>Фильтры</p>
              </div>
              <button type="button" className={styles.filterClose} onClick={close} aria-label="Close filters">
                ×
              </button>
            </header>

            <div className={styles.filterBody}>
              <div className={styles.filterSection}>
                <p className={styles.filterSectionTitle}>Категории</p>
                <div className={styles.filterList}>
                  {categories.length === 0 ? (
                    <p className={styles.filterEmpty}>Нет доступных категорий</p>
                  ) : (
                    categories.map((category) => {
                      const active = nextCategory === category.id;
                      const buttonClassName = [styles.filterChip, active ? styles.filterChipActive : undefined]
                        .filter(Boolean)
                        .join(' ');
                      return (
                        <button
                          key={category.id}
                          type="button"
                          className={buttonClassName}
                          onClick={() => setNextCategory(active ? null : category.id)}
                        >
                          {category.name}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className={styles.filterSection}>
                <p className={styles.filterSectionTitle}>Теги</p>
                <div className={[styles.filterList, styles.filterListScrollable].join(' ')}>
                  {tags.length === 0 ? (
                    <p className={styles.filterEmpty}>Нет доступных тегов</p>
                  ) : (
                    tags.map((tag) => {
                      const active = nextTags.includes(tag.id);
                      const buttonClassName = [styles.filterChip, active ? styles.filterChipActive : undefined]
                        .filter(Boolean)
                        .join(' ');
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          className={buttonClassName}
                          onClick={() => toggleTag(tag.id)}
                        >
                          {tag.name}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className={styles.filterSection}>
                <p className={styles.filterSectionTitle}>Ингредиенты</p>
                <div className={[styles.filterList, styles.filterListScrollable].join(' ')}>
                  {ingredients.length === 0 ? (
                    <p className={styles.filterEmpty}>Нет доступных ингредиентов</p>
                  ) : (
                    ingredients.map((ingredient) => {
                      const active = nextIngredients.includes(ingredient.id);
                      const buttonClassName = [styles.filterChip, active ? styles.filterChipActive : undefined]
                        .filter(Boolean)
                        .join(' ');
                      return (
                        <button
                          key={ingredient.id}
                          type="button"
                          className={buttonClassName}
                          onClick={() => toggleIngredient(ingredient.id)}
                        >
                          {ingredient.name}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <footer className={styles.filterActions}>
              <button type="button" className={styles.filterReset} onClick={reset}>
                Сбросить
              </button>
              <button type="button" className={styles.filterApply} onClick={applyFilters}>
                Применить фильтры
              </button>
            </footer>
          </div>
        </div>
      ) : null}
    </div>
  );
}