// as const - это const assertion
export const RECIPE_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const;
export type RecipeStatus = (typeof RECIPE_STATUSES)[number];
