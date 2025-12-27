'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { RecipeDetails } from '@/types/recipes';
import { getApiUrl } from '@/lib/api';
import baseStyles from '@/app/page.module.css';
import formStyles from '@/app/recipes/new/new-recipe.module.css';
import styles from './recipe-details.module.css';

interface RecipeDetailsClientProps {
  recipe: RecipeDetails;
  isAdmin: boolean;
  canEdit: boolean;
  canFavorite: boolean;
  isFavoriteInitial: boolean;
  isAuthenticated: boolean;
}

const withFallback = (value: string | null | undefined, fallback: string) =>
  value && value.toString().trim().length > 0 ? value.toString() : fallback;

export function RecipeDetailsClient({
  recipe,
  isAdmin,
  canEdit,
  canFavorite,
  isFavoriteInitial,
  isAuthenticated,
}: RecipeDetailsClientProps) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(isFavoriteInitial);
  const [actionError, setActionError] = useState('');
  const [actionStatus, setActionStatus] = useState('');

  const loginRedirect = `/auth/login?next=/recipes/${recipe.id}`;
  const adminRedirect = `/profile?activeTab=verification`

  const author = withFallback(recipe.authorName, 'Автор неизвестен 🤨');
  const title = withFallback(recipe.title, 'Без названия');
  const description = withFallback(recipe.description, 'Описание не указано');
  const instructions = withFallback(recipe.instructions, 'Инструкция пока не добавлена');
  const cookingTime = recipe.cookingTime ? `${recipe.cookingTime} мин` : 'Не указано';
  const servings = recipe.servings;
  const categoryName = withFallback(recipe.category?.name, 'Без категории');
  const uncorrectStatus = ['PENDING', 'REJECTED']
  const status = recipe.status;


  const handleEdit = () => {
    if (!canEdit) { return; }
    router.push(`/recipes/${recipe.id}/edit`);
  };

  const handleAdminBack = () => {
    if (!isAdmin) { return; }
    router.replace(adminRedirect);
  }

  const handleDelete = async () => {
    if (!canEdit) { return; }
    setActionError('');
    setActionStatus('');

    const confirmed = window.confirm('Удалить рецепт?');
    if (!confirmed) { return; }

    try {
      const response = await fetch(getApiUrl(`/v1/recipes/${recipe.id}`), {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.status === 401) {
        router.replace(loginRedirect);
        return;
      }

      if (!response.ok) {
        setActionError('Не удалось удалить рецепт');
        return;
      }

      router.replace('/');
      router.refresh();
    } catch (error) {
      console.error('Failed to delete recipe', error);
      setActionError('Не получилось удалить рецепт. Попробуйте позже');
    }
  };

  const handleFavoriteToggle = async () => {
    if (!canFavorite) { return; }

    setActionError('');
    setActionStatus('');

    if (!isAuthenticated) {
      router.replace(loginRedirect);
      return;
    }

    const method = isFavorite ? 'DELETE' : 'POST';

    try {
      const response = await fetch(getApiUrl(`/v1/recipes/${recipe.id}/favorite`), {
        method,
        credentials: 'include',
      });

      if (response.status === 401) {
        router.replace(loginRedirect);
        return;
      }

      if (!response.ok) {
        setActionError('Не удалось обновить избранное');
        return;
      }

      setIsFavorite((prev) => !prev);
      setActionStatus(!isFavorite ? 'Добавлено в избранное' : 'Удалено из избранного');
    } catch (error) {
      console.error('Failed to toggle favorite', error);
      setActionError('Не получилось обновить избранное. Попробуйте позже');
    }
  };

  return (
    <div className={styles.details}>
      <div className={formStyles.formLayout}>
        <div className={formStyles.uploadColumn}>
          <div className={styles.previewCard}>
            {recipe.imageUrl ? (
              <Image
                src={recipe.imageUrl}
                alt={recipe.title}
                fill
                sizes="317px"
                className={styles.previewImage}
                unoptimized
              />
            ) : (
              <div className={baseStyles.cardImageFallback}>
                {recipe.category?.name?.slice(0, 8).toUpperCase() ||
                  "Представьте здесь самое вкусное блюдо)"}
              </div>
            )}
          </div>

          <div className={styles.actions}>
            {canEdit ? (
              <>
                <button className={`${styles.actionButton} ${styles.editButton}`} type="button" onClick={handleEdit}>
                  Редактировать
                </button>
                <button
                  className={`${styles.actionButton} ${styles.deleteButton}`}
                  type="button"
                  onClick={handleDelete}
                >
                  Удалить
                </button>
              </>
            ) : null}

            {canFavorite && !uncorrectStatus.includes(status.toUpperCase()) ? (
              <>
                <button
                  className={`${styles.actionButton} ${styles.favoriteButton}`}
                  type="button"
                  onClick={handleFavoriteToggle}
                >
                  {isFavorite ? 'В избранном' : 'В избранное'}
                </button>
              </>
            ) : null}
          </div>

          {status === 'REJECTED' && !isAdmin ? (
            <p className={styles.error}>
              Причина отклонения: {withFallback(recipe.rejectionReason, 'причина не указана')}.{' '}
              Внесите изменения и отправьте заново)
            </p>
          ) : null}
          {status === 'PENDING' && !isAdmin ? (
            <p className={styles.statusText}>
              Рецепт в процессе модерации. Вы можете увидеть его в публичном доступе после модерации
            </p>
          ) : null}

          {isAdmin && status.toUpperCase() === 'PENDING' ? (
            <>
              <button
                className={`${styles.actionButton} ${styles.adminButton}`}
                type="button"
                onClick={handleAdminBack}
              >
                Вернуться обратно
              </button>
            </>
          ) : null}

          {actionError ? <p className={styles.error}>{actionError}</p> : null}
          {actionStatus ? <p className={styles.statusText}>{actionStatus}</p> : null}
        </div>

        <div className={formStyles.fields}>
          <div className={formStyles.field}>
            <label className={formStyles.label} htmlFor="author">Автор</label>
            <input
              id="author"
              readOnly
              className={`${formStyles.input} ${styles.readOnly}`}
              value={author}
            />
          </div>

          <div className={formStyles.field}>
            <label className={formStyles.label} htmlFor="title">Название</label>
            <input
              id="title"
              readOnly
              className={`${formStyles.input} ${styles.readOnly}`}
              value={title}
            />
          </div>

          <div className={formStyles.field}>
            <label className={formStyles.label} htmlFor="description">Короткое описание</label>
            <textarea
              id="description"
              readOnly
              className={`${formStyles.textarea} ${styles.readOnly} ${styles.textareaReadOnly} ${formStyles.areaScrollable}`}
              value={description}
              rows={3}
            />
          </div>

          <div className={formStyles.field}>
            <label className={formStyles.label} htmlFor="instructions">Инструкция приготовления</label>
            <textarea
              id="instructions"
              readOnly
              className={`${formStyles.textarea} ${styles.readOnly} ${styles.textareaReadOnly} ${formStyles.areaScrollable}`}
              value={instructions}
              rows={5}
            />
          </div>

          <div className={formStyles.field}>
            <label className={formStyles.label} htmlFor="time">Время приготовления</label>
            <input
              id="time"
              readOnly
              className={`${formStyles.input} ${styles.readOnly}`}
              value={cookingTime}
            />
          </div>

          <div className={formStyles.field}>
            <label className={formStyles.label} htmlFor="servings">Количество порций</label>
            <input
              id="servings"
              readOnly
              className={`${formStyles.input} ${styles.readOnly}`}
              value={servings}
            />
          </div>

          <section className={formStyles.section}>
            <p className={formStyles.sectionLabel}>Ингредиенты</p>
            <div className={formStyles.ingredientsCard}>
              {recipe.ingredients.length === 0 ? (
                <p className={styles.placeholderValue}>Ингредиенты не указаны</p>
              ) : (
                recipe.ingredients.map((ingredient, index) => (
                  <div key={`${ingredient.id}-${index}`} className={formStyles.ingredientRow}>
                    <input
                      readOnly
                      className={`${formStyles.select} ${styles.readOnly}`}
                      value={withFallback(ingredient.name, 'Не указано')}
                    />
                    <input
                      readOnly
                      className={`${formStyles.inputSmall} ${styles.readOnly}`}
                      value={String(ingredient.quantity ?? '—')}
                    />
                    <input
                      readOnly
                      className={`${formStyles.inputSmall} ${styles.readOnly}`}
                      value={withFallback(ingredient.unit, '—')}
                    />
                  </div>
                ))
              )}
            </div>
          </section>

          <section className={formStyles.section}>
            <p className={formStyles.sectionLabel}># Теги</p>
            <div className={styles.tagGroup}>
              {recipe.tags.length === 0 ? (
                <span className={styles.placeholderValue}>Тегов нет</span>
              ) : (
                recipe.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className={`${baseStyles.filterChip} ${baseStyles.filterChipActive}`}
                  >
                    {tag.name}
                  </span>
                ))
              )}
            </div>
          </section>

          <section className={formStyles.section}>
            <p className={formStyles.sectionLabel}># Категории</p>
            <div className={styles.tagGroup}>
              {recipe.category ? (
                <span className={`${baseStyles.filterChip} ${baseStyles.filterChipActive}`}>
                  {recipe.category.name}
                </span>
              ) : (
                <span className={styles.placeholderValue}>{categoryName}</span>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
