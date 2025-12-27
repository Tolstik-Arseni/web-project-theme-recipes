import { FavoriteRepository } from '@/modules/favorites/infrastructure/repositories/favorite.repository';
import { FavoriteRecipeDto } from '@/modules/favorites/application/dto/favorite-recipe.dto';

export class FavoriteService {
  constructor(private readonly repository: FavoriteRepository) {}

  addToFavorites(userId: string, payload: FavoriteRecipeDto) {
    return this.repository.link(userId, payload.recipeId);
  }

  removeFromFavorites(userId: string, recipeId: string) {
    return this.repository.unlink(userId, recipeId);
  }

  listFavorites(userId: string) {
    return this.repository.listByUser(userId);
  }
}
