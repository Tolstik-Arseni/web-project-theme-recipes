export type RecipeIngredientDto = {
  ingredientId: string;
  quantity: number;
  unit: string;
  position?: number; // можно сделать опциональным
};