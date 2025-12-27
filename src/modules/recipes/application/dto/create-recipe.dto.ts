import { RecipeIngredientDto } from "./recipe-ingredient.dto";

export interface CreateRecipeDto {
  title: string;
  description?: string;
  cookingTime: number;
  servings: number;
  instructions: string;
  ingredients: RecipeIngredientDto[];
  tags: string[];
  categoryId?: string;
  imageUrl?: string;
}
