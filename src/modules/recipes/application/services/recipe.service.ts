import { BaseService } from '@/modules/shared/application/base.service';
import { RecipeRepository } from '@/modules/recipes/infrastructure/repositories/recipe.repository';
import { CreateRecipeDto } from '@/modules/recipes/application/dto/create-recipe.dto';
import { UpdateRecipeDto } from '@/modules/recipes/application/dto/update-recipe.dto';
import { FilterRecipesDto } from '@/modules/recipes/application/dto/filter-recipes.dto';

export class RecipeService extends BaseService<RecipeRepository> {
  constructor(repository: RecipeRepository) {
    super(repository);
  }

  list(filters?: FilterRecipesDto) {
    return this.repository.listWithFilters(filters);
  }

  findById(recipeId: string) {
    return this.repository.findById(recipeId);
  }

  create(author: Express.UserClaims | undefined, payload: CreateRecipeDto) {
    return this.repository.queueCreation(author, payload);
  }

  update(recipeId: string, author: Express.UserClaims | undefined, payload: UpdateRecipeDto) {
    return this.repository.updateRecipe(recipeId, author, payload);
  }

  delete(recipeId: string) {
    return this.repository.softDelete(recipeId);
  }

  isRecipesBelongTo(user: Express.UserClaims | undefined, recipeId: string) {
    return this.repository.isUsersRecipes(user!.id, recipeId);
  }
}
