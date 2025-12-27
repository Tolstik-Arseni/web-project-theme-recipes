"use client";

import Link from "next/link";
import Image from "next/image";
import styles from "@/app/page.module.css";
import type { RecipeSummary } from "@/types/recipes";
import { ClockIcon } from "@/app/components/home/icons";

interface RecipeGridProps {
  recipes: RecipeSummary[];
}

const FALLBACK_LABEL = "KURSACH";

export function RecipeGrid({ recipes }: RecipeGridProps) {
  if (recipes.length === 0) { return null; }

  return (
    <div className={styles.grid}>
      {recipes.map((recipe) => (
        <Link
          key={recipe.id}
          href={`/recipes/${recipe.id}`}
          className={styles.cardLink}
        >
          <article className={styles.card}>
            <div className={styles.cardImage}>
              {recipe.imageUrl ? (
                <Image
                  src={recipe.imageUrl}
                  alt={recipe.title}
                  loading="lazy"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  style={{ objectFit: "cover" }} // изображение обрезается по краям
                />
              ) : (
                <div className={styles.cardImageFallback}>
                  {recipe.category?.name?.slice(0, 8).toUpperCase() ||
                    FALLBACK_LABEL}
                </div>
              )}
              <div className={styles.cardGradient} />
              <div className={styles.cardHoverOverlay}>
                <p className={styles.cardHoverTitle}>{recipe.title}</p>

                <p className={styles.cardHoverDescription}>
                  {recipe.description ??
                    "Рецепт пока без описания, но уже готов к приготовлению"}
                </p>

                <div className={styles.cardHoverMeta}>
                  <ClockIcon className={styles.cardHoverMetaIcon} />
                  <span>{recipe.cookingTime} мин</span>
                </div>
              </div>
            </div>
          </article>
        </Link>
      ))}
    </div>
  );
}
