import { RecipeIngredientDto } from "./recipe-ingredient.dto";

export interface UpdateRecipeDto {
  title?: string;
  description?: string | null;
  cookingTime?: number;
  servings?: number;
  instructions?: string;
  ingredients?: RecipeIngredientDto[];
  tags?: string[];
  categoryId?: string | null;
  imageUrl?: string | null;
}
