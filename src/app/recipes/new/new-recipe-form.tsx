'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import type { RecipeCategorySummary, RecipeDetails, RecipeIngredientSummary, RecipeTagSummary } from '@/types/recipes';
import { getApiUrl } from '@/lib/api';
import baseStyles from '@/app/page.module.css';
import styles from './new-recipe.module.css';

type IngredientRow = {
  ingredientId: string;
  quantity: string;
  unit: string;
};

type FieldErrorKey =
  | 'title'
  | 'description'
  | 'instructions'
  | 'cookingTime'
  | 'servings'
  | 'ingredients'
  | 'tags'
  | 'category'
  | 'image';

type FieldErrors = Partial<Record<FieldErrorKey, string>>;

interface NewRecipeFormProps {
  directories: {
    categories: RecipeCategorySummary[];
    tags: RecipeTagSummary[];
    ingredients: RecipeIngredientSummary[];
  };
  mode?: 'create' | 'edit';
  initialRecipe?: RecipeDetails;
  recipeId?: string;
}

const createRecipeUrl = getApiUrl('/v1/recipes');

const initialIngredientRow: IngredientRow = { ingredientId: '', quantity: '', unit: '' };
type TextField = 'title' | 'description' | 'instructions' | 'cookingTime' | 'servings';
type NullableField = 'categoryId';
type FormState = {
  title: string;
  description: string;
  instructions: string;
  cookingTime: string;
  servings: string;
  categoryId: string | null;
  tags: string[];
  ingredients: IngredientRow[];
  imageDataUrl: string | null;
};

function toFormState(recipe?: RecipeDetails): FormState {
  if (!recipe) {
    return {
      title: '',
      description: '',
      instructions: '',
      cookingTime: '',
      servings: '1',
      categoryId: null,
      tags: [],
      ingredients: [{ ...initialIngredientRow }],
      imageDataUrl: null,
    };
  }

  const mappedIngredients =
    recipe.ingredients.length > 0
      ? recipe.ingredients.map((item) => ({
          ingredientId: item.id,
          quantity: item.quantity ? String(item.quantity) : '',
          unit: item.unit ?? '',
        }))
      : [{ ...initialIngredientRow }];

  return {
    title: recipe.title ?? '',
    description: recipe.description ?? '',
    instructions: recipe.instructions ?? '',
    cookingTime: recipe.cookingTime ? String(recipe.cookingTime) : '',
    servings: recipe.servings ? String(recipe.servings) : '1',
    categoryId: recipe.category?.id ?? null,
    tags: recipe.tags.map((tag) => tag.id),
    ingredients: mappedIngredients,
    imageDataUrl: recipe.imageUrl,
  };
}

function areRecipesEqual(currentRecipe: FormState, initialRecipe?: RecipeDetails): boolean {
  if (!initialRecipe) return false;

  if (currentRecipe.imageDataUrl !== initialRecipe.imageUrl) return false;
  if ((currentRecipe.title.trim() ?? '') !== (initialRecipe.title.trim() ?? '')) return false;
  if ((currentRecipe.description?.trim() ?? '') !== (initialRecipe.description?.trim() ?? '')) return false;
  if (currentRecipe.instructions !== initialRecipe.instructions) return false;
  
  if (Number(currentRecipe.cookingTime) !== initialRecipe.cookingTime) return false;
  if (Number(currentRecipe.servings) !== initialRecipe.servings) return false;

  if (currentRecipe.categoryId !== (initialRecipe.category?.id ?? null)) return false;

  if (currentRecipe.tags.length !== initialRecipe.tags.length) return false;
  const detailTagIds = new Set(initialRecipe.tags.map(tag => tag.id));
  if (!currentRecipe.tags.every(tagId => detailTagIds.has(tagId))) return false;

  if (currentRecipe.ingredients.length !== initialRecipe.ingredients.length) return false;

  for (let i = 0; i < currentRecipe.ingredients.length; i++) {
    const formIng = currentRecipe.ingredients[i];
    const detailIng = initialRecipe.ingredients[i];

    if (formIng.ingredientId !== detailIng.id) return false;
    if (formIng.unit !== detailIng.unit) return false;
    if (Number(formIng.quantity) !== detailIng.quantity) return false;
  }

  return true;
}


export function NewRecipeForm({
  directories,
  mode = 'create',
  initialRecipe,
  recipeId,
}: NewRecipeFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEditMode = mode === 'edit';
  const buttonTitle = isEditMode ? 'Обновить рецепт' : 'Создать рецепт'

  const [form, setForm] = useState<FormState>(() => toFormState(initialRecipe));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(initialRecipe?.imageUrl ?? null);

  useEffect(() => {
    if (initialRecipe) {
      setForm(toFormState(initialRecipe));
      setImagePreview(initialRecipe.imageUrl ?? null);
    }
  }, [initialRecipe]);

  const tagSet = useMemo(() => new Set(form.tags), [form.tags]);

  const resetStatus = () => {
    setSubmitError('');
    setSubmitSuccess('');
  };

  const handleInputChange = (field: TextField | NullableField, value: string | null) => {
    resetStatus();
    setErrors((prev) => ({ ...prev, [field]: undefined }));

    setForm((prev) => ({
      ...prev,
      [field]: field === 'categoryId' ? value : value ?? '',
    }));
  };

  // Partial<IngredientRow> - необязательно передавать все поля
  const handleIngredientChange = (index: number, patch: Partial<IngredientRow>) => {
    resetStatus();

    // копируем все прошлые ошибки (...prev) и перезаписываем поле ingredients
    setErrors((prev) => ({ ...prev, ingredients: undefined }));

    setForm((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((row, idx) => (idx === index ? { ...row, ...patch } : row)),
    })); // создаем новый массив, чтобы реакт увидел изменения
  };

  const addIngredientRow = () => {
    setForm((prev) => ({ ...prev, ingredients: [...prev.ingredients, { ...initialIngredientRow }] }));
  };

  const removeIngredientRow = (index: number) => {
    setForm((prev) => {
      if (prev.ingredients.length === 1) { return prev; }
      return { ...prev, ingredients: prev.ingredients.filter((_, idx) => idx !== index) };
    });
  };

  const toggleTag = (id: string) => {
    resetStatus();
    setErrors((prev) => ({ ...prev, tags: undefined }));

    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(id) ? prev.tags.filter((tagId) => tagId !== id) : [...prev.tags, id],
    }));
  };

  const toggleCategory = (id: string) => {
    resetStatus();
    setErrors((prev) => ({ ...prev, category: undefined }));

    setForm((prev) => ({ ...prev, categoryId: prev.categoryId === id ? null : id }));
  };

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, image: 'Загрузите файл изображения!' }));
      return;
    }

    const reader = new FileReader();

    // автоматически сработает, когда FileReader закончит чтение файла
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      
      setForm((prev) => ({ ...prev, imageDataUrl: dataUrl }))
      setImagePreview(dataUrl);
      setErrors((prev) => ({ ...prev, image: undefined }));
    };

    reader.readAsDataURL(file);
  };

  // обработка выбора файла через <input type="file">
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) { handleFile(file); }
  };

  // сработает, когда пользователь отпускает файл над <div>
  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault(); // убираем стандартное поведение

    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];

    if (file) { handleFile(file); }
  };

  // срабатывает, когда файл находится над карточкой
  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const validateForm = (): FieldErrors => {
    const nextErrors: FieldErrors = {};

    const title = form.title.trim();
    const instructions = form.instructions.trim();
    const cookingTime = Number(form.cookingTime);
    const servings = Number(form.servings);

    if (title.length < 3) {
      nextErrors.title = 'Название должно быть не короче 3 символов';
    }

    if (instructions.length < 20) {
      nextErrors.instructions = 'Опишите инструкцию подробнее (минимум 20 символов)';
    }

    if (!Number.isFinite(cookingTime) || cookingTime <= 0) {
      nextErrors.cookingTime = 'Укажите время приготовления в минутах';
    }

    if (!Number.isFinite(servings) || servings <= 0) {
      nextErrors.servings = 'Количество порций должно быть больше нуля';
    }

    const filledIngredients = form.ingredients.filter(
      (row) => row.ingredientId || row.quantity.trim() || row.unit.trim(),
    );

    if (filledIngredients.length === 0) {
      nextErrors.ingredients = 'Добавьте хотя бы один ингредиент';
    } else {
      const hasIncomplete = filledIngredients.some(
        (row) =>
          !row.ingredientId ||
          !Number.isFinite(Number(row.quantity)) ||
          Number(row.quantity) <= 0 ||
          row.unit.trim().length === 0,
      );

      if (hasIncomplete) {
        nextErrors.ingredients = 'Для каждого ингредиента заполните название, количество ( > 0 ) и единицу измерения';
      }

      const ids = filledIngredients.map((row) => row.ingredientId).filter(Boolean);
      const hasDuplicates = new Set(ids).size !== ids.length;
      if (hasDuplicates) {
        nextErrors.ingredients = 'Ингредиенты не должны повторяться';
      }
    }

    return nextErrors;
  };

  const mapServerError = (code?: string): { fieldErrors: FieldErrors; message?: string } => {
    const fieldErrors: FieldErrors = {};
    let message: string | undefined;

    switch (code) {
      case 'TITLE_INVALID':
        fieldErrors.title = 'Название слишком короткое';
        break;
      case 'INSTRUCTIONS_INVALID':
        fieldErrors.instructions = 'Инструкция должна быть подробнее';
        break;
      case 'COOKING_TIME_INVALID':
        fieldErrors.cookingTime = 'Укажите корректное время приготовления';
        break;
      case 'SERVINGS_INVALID':
        fieldErrors.servings = 'Количество порций указано неверно';
        break;
      case 'INGREDIENTS_REQUIRED':
        fieldErrors.ingredients = 'Нужно добавить ингредиенты';
        break;
      case 'INGREDIENT_NOT_FOUND':
        fieldErrors.ingredients = 'Некоторые ингредиенты больше недоступны';
        break;
      case 'TAG_NOT_FOUND':
        fieldErrors.tags = 'Некоторые теги больше недоступны';
        break;
      case 'CATEGORY_NOT_FOUND':
        fieldErrors.category = 'Категория больше не существует';
        break;
      case 'UNAUTHORIZED':
      case 'FORBIDDEN':
        message = 'Сессия истекла. Войдите заново';
        break;
      default:
        message = 'Не удалось создать рецепт. Попробуйте ещё раз';
        break;
    }

    return { fieldErrors, message };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    resetStatus();

    if (isEditMode && !recipeId) {
      setSubmitError('Что-то пошло не так(');
      return;
    }

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const normalizedIngredients = form.ingredients
      .filter((row) => row.ingredientId && row.quantity && row.unit)
      .map((row, index) => ({
        ingredientId: row.ingredientId,
        quantity: Number(row.quantity),
        unit: row.unit.trim(),
        position: index,
      }));

    setIsSubmitting(true);
    setErrors({});

    const targetUrl = isEditMode ? getApiUrl(`/v1/recipes/${recipeId}`) : createRecipeUrl;
    const method = isEditMode ? 'PATCH' : 'POST';

    try {
      if (method === 'PATCH' && areRecipesEqual(form, initialRecipe)) {
        setSubmitSuccess('Рецепт остался без изменений');
        router.replace(`/recipes/${recipeId}`);
        return;
      }

      const response = await fetch(targetUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim() || undefined,
          instructions: form.instructions.trim(),
          cookingTime: Number(form.cookingTime),
          servings: Number(form.servings),
          categoryId: form.categoryId ?? undefined,
          tags: form.tags,
          ingredients: normalizedIngredients,
          imageUrl: form.imageDataUrl ?? undefined,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { data?: { recipeId?: string }; error?: string; details?: unknown }
        | null;

      if (!response.ok) {
        const { fieldErrors, message } = mapServerError(payload?.error);

        setErrors(fieldErrors);

        if (response.status === 401) {
          const nextPath = isEditMode && recipeId ? `/recipes/${recipeId}/edit` : '/recipes/new';
          router.replace(`/auth/login?next=${nextPath}`);
          return;
        }

        if (message) { setSubmitError(message); }

        return;
      }

      if (isEditMode) {
        setSubmitSuccess('Рецепт обновлен!');
        router.replace(`/recipes/${recipeId}`); // переходит по адресу при этом не сохраняет prev в истории
        router.refresh(); // делает обновление данных без полной перезагрузки
        return;
      }

      setSubmitSuccess('Рецепт отправлен на модерацию. Спасибо!');
      setForm(toFormState());
      setImagePreview(null);
    } catch (error) {
      console.error('Failed to submit recipe', error);
      setSubmitError(
        isEditMode
          ? 'Не удалось обновить рецепт'
          : 'Не удалось отправить рецепт. Попробуйте ещё раз',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.formLayout}>
        <div className={styles.uploadColumn}>
          <div
            className={[
              styles.uploadCard,
              isDragging ? styles.uploadCardActive : undefined,
              errors.image ? styles.inputError : undefined,
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            role="button"
            aria-label="Загрузить фото рецепта"
          >
            {imagePreview ? (
              <div className={styles.previewWrapper}>
                <Image
                  src={imagePreview}
                  alt="Фото рецепта"
                  fill
                  sizes="317px"
                  className={styles.previewImage}
                  unoptimized
                />
              </div>
            ) : (
              <div>
                <Image src="/download.svg" alt="Загрузить" width={46} height={46} />
                <p className={styles.uploadHint}>Выберите фото или перетащите его сюда</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className={styles.hiddenInput}
              onChange={handleFileChange}
            />
          </div>
          {errors.image ? <p className={styles.fieldError}>{errors.image}</p> : null}

          {/**disabled - делает кнопку некликабельной во время отправки*/}
          <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
            {
              isSubmitting ? 'Сохраняем...' : buttonTitle
            }
          </button>

          {submitError ? <p className={`${styles.status} ${styles.errorText}`}>{submitError}</p> : null}
          {submitSuccess ? <p className={`${styles.status} ${styles.successText}`}>{submitSuccess}</p> : null}
        </div>

        <div className={styles.fields}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="title">Название</label>
            <input
              id="title"
              name="title"
              className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
              value={form.title}
              onChange={(event) => handleInputChange('title', event.target.value)}
              placeholder="Например, паста с соусом"
            />
            {errors.title ? <p className={styles.fieldError}>{errors.title}</p> : null}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="description">Короткое описание</label>
            <textarea
              id="description"
              name="description"
              className={`${styles.textarea} ${errors.description ? styles.inputError : ''} ${styles.areaScrollable}`}
              value={form.description}
              onChange={(event) => handleInputChange('description', event.target.value)}
              placeholder="Чем уникален рецепт и что в нем главное"
              rows={3}
            />
            {errors.description ? <p className={styles.fieldError}>{errors.description}</p> : null}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="instructions">Инструкция приготовления</label>
            <textarea
              id="instructions"
              name="instructions"
              className={`${styles.textarea} ${errors.instructions ? styles.inputError : ''} ${styles.areaScrollable}`}
              value={form.instructions}
              onChange={(event) => handleInputChange('instructions', event.target.value)}
              placeholder="Пошаговое описание приготовления"
              rows={5}
            />
            {errors.instructions ? <p className={styles.fieldError}>{errors.instructions}</p> : null}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="cookingTime">Время приготовления (мин)</label>
              <input
                id="cookingTime"
                name="cookingTime"
                type="number"
                min={1}
                inputMode="numeric"
                className={`${styles.input} ${errors.cookingTime ? styles.inputError : ''}`}
                value={form.cookingTime}
                onChange={(event) => handleInputChange('cookingTime', event.target.value)}
              />
              {errors.cookingTime ? <p className={styles.fieldError}>{errors.cookingTime}</p> : null}
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="servings">Порций</label>
              <input
                id="servings"
                name="servings"
                type="number"
                min={1}
                inputMode="numeric"
                className={`${styles.input} ${errors.servings ? styles.inputError : ''}`}
                value={form.servings}
                onChange={(event) => handleInputChange('servings', event.target.value)}
              />
              {errors.servings ? <p className={styles.fieldError}>{errors.servings}</p> : null}
            </div>
          </div>

          <section className={styles.section}>
            <p className={styles.sectionLabel}>Ингредиенты</p>
            <div className={styles.ingredientsCard}>
              {form.ingredients.map((row, index) => (
                <div key={index} className={styles.ingredientRow}>
                  <select
                    className={styles.select}
                    value={row.ingredientId}
                    onChange={(event) => handleIngredientChange(index, { ingredientId: event.target.value })}
                  >
                    <option value="">Выберите ингредиент</option>
                    {directories.ingredients.map((ingredient) => (
                      <option key={ingredient.id} value={ingredient.id}>{ingredient.name}</option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min={0}
                    inputMode="decimal"
                    className={styles.inputSmall}
                    placeholder="Количество"
                    value={row.quantity}
                    onChange={(event) => handleIngredientChange(index, { quantity: event.target.value })}
                  />

                  <input
                    className={styles.inputSmall}
                    placeholder="г, мл, шт"
                    value={row.unit}
                    onChange={(event) => handleIngredientChange(index, { unit: event.target.value })}
                  />

                  <button
                    type="button"
                    className={styles.removeButton}
                    onClick={() => removeIngredientRow(index)}
                    aria-label="Убрать ингредиент"
                  >
                    <Image src="/delete.svg" alt="Удалить" width={16} height={16} />
                  </button>
                </div>
              ))}
              <button type="button" className={styles.addIngredient} onClick={addIngredientRow}>
                + Добавить ингредиент
              </button>
            </div>
            {errors.ingredients ? <p className={styles.fieldError}>{errors.ingredients}</p> : null}
          </section>

          <section className={styles.section}>
            <p className={styles.sectionLabel}># Теги</p>
            <div className={styles.chips}>
              {directories.tags.length === 0 ? (
                <span className={styles.emptyHint}>Нет доступных тегов</span>
              ) : (
                directories.tags.map((tag) => {
                  const active = tagSet.has(tag.id);
                  const className = [baseStyles.filterChip, active ? baseStyles.filterChipActive : undefined]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      className={className}
                      onClick={() => toggleTag(tag.id)}
                    >
                      {tag.name}
                    </button>
                  );
                })
              )}
            </div>
            {errors.tags ? <p className={styles.fieldError}>{errors.tags}</p> : null}
          </section>

          <section className={styles.section}>
            <p className={styles.sectionLabel}># Категория</p>
            <div className={styles.chips}>
              {directories.categories.length === 0 ? (
                <span className={styles.emptyHint}>Категорий пока нет</span>
              ) : (
                directories.categories.map((category) => {
                  const active = form.categoryId === category.id;
                  const className = [baseStyles.filterChip, active ? baseStyles.filterChipActive : undefined]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <button
                      key={category.id}
                      type="button"
                      className={className}
                      onClick={() => toggleCategory(category.id)}
                    >
                      {category.name}
                    </button>
                  );
                })
              )}
            </div>
            {errors.category ? <p className={styles.fieldError}>{errors.category}</p> : null}
          </section>
        </div>
      </div>
    </form>
  );
}
