export interface FavoriteProps {
  userId: string;
  recipeId: string;
  addedAt: Date;
}

export class Favorite {
  constructor(public readonly props: FavoriteProps) {}
}
