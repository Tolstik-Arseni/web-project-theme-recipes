export interface IngredientProps {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Ingredient {
  constructor(public readonly props: IngredientProps) {}
}
