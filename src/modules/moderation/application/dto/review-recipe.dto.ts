export interface ReviewRecipeDto {
  recipeId: string;
  status: 'APPROVED' | 'REJECTED';
  reason?: string;
}
