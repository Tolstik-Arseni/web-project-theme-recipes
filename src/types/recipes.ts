export type RecipeStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface RecipeCategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface RecipeTagSummary {
  id: string;
  name: string;
}

export interface RecipeIngredientSummary {
  id: string;
  name: string;
}

export interface RecipeSummary {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  authorId: string | null;
  authorName: string | null;
  cookingTime: number;
  servings: number;
  status: RecipeStatus;
  category: RecipeCategorySummary | null;
  tags: RecipeTagSummary[];
  ingredients: RecipeIngredientSummary[];
  imageUrl: string | null;
}

export interface RecipeIngredientDetails extends RecipeIngredientSummary {
  quantity: number;
  unit: string;
}

export interface RecipeDetails extends Omit<RecipeSummary, 'ingredients'> {
  instructions: string;
  rejectionReason: string | null;
  ingredients: RecipeIngredientDetails[];
}

export type RecipeSort = 'popular' | 'recent' | 'time-asc' | 'time-desc';
