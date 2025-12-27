export interface FilterRecipesDto {
  search?: string;
  categoryIds?: string[];
  tagIds?: string[];
  ingredientIds?: string[];
  sort?: 'popular' | 'recent' | 'time-asc' | 'time-desc';
  authorId?: string;
}
