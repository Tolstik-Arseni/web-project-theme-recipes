import { Router } from 'express';
import { requireAuth } from '@/server/http/middlewares/auth-guard';
import { UserService } from '@/modules/users/application/services/user.service';
import { UserRepository } from '@/modules/users/infrastructure/repositories/user.repository';
import { success } from '@/server/http/responses/api-response';
import { unwrapResult } from '@/server/http/utils/result';
import { RecipeService } from '@/modules/recipes/application/services/recipe.service';
import { RecipeRepository } from '@/modules/recipes/infrastructure/repositories/recipe.repository';
import { FavoriteService } from '@/modules/favorites/application/services/favorite.service';
import { FavoriteRepository } from '@/modules/favorites/infrastructure/repositories/favorite.repository';

const profileRouter = Router();
const userService = new UserService(new UserRepository());
const recipeService = new RecipeService(new RecipeRepository());
const favoriteService = new FavoriteService(new FavoriteRepository());

profileRouter.use(requireAuth);

profileRouter.get('/', async (req, res, next) => {
  try {
    const profile = unwrapResult(await userService.getProfile(req.user!.id), 404);

    return success(res, profile);
  } catch (error) {
    next(error);
  }
});

profileRouter.patch('/', async (req, res, next) => {
  try {
    unwrapResult(await userService.updateProfile(req.user!.id, req.body));

    return success(res, { updated: true });
  } catch (error) {
    next(error);
  }
});

profileRouter.get('/recipes', async (req, res, next) => {
  try {
    const recipes = unwrapResult(await recipeService.list({ authorId: req.user!.id }),);

    return success(res, recipes);
  } catch (error) {
    next(error);
  }
});

profileRouter.get('/favorites', async (req, res, next) => {
  try {
    const favorites = unwrapResult(await favoriteService.listFavorites(req.user!.id));
    
    return success(res, favorites);
  } catch (error) {
    next(error);
  }
});

export { profileRouter };
