import { Router } from 'express';
import { RecipeService } from '@/modules/recipes/application/services/recipe.service';
import { RecipeRepository } from '@/modules/recipes/infrastructure/repositories/recipe.repository';
import { FavoriteService } from '@/modules/favorites/application/services/favorite.service';
import { FavoriteRepository } from '@/modules/favorites/infrastructure/repositories/favorite.repository';
import { optionalAuth, requireAuth } from '@/server/http/middlewares/auth-guard';
import { success } from '@/server/http/responses/api-response';
import { unwrapResult } from '@/server/http/utils/result';
import { ApiError } from '@/server/http/errors/api-error';

// DTO (объект передачи данных) — это шаблон проектирования для корректной передаче данных
import type { FilterRecipesDto } from '@/modules/recipes/application/dto/filter-recipes.dto';

const recipesRouter = Router();
const recipeService = new RecipeService(new RecipeRepository());
const favoriteService = new FavoriteService(new FavoriteRepository());

recipesRouter.get('/', async (req, res, next) => {
  try {
    const filters = buildFilters(req.query);

    const recipes = unwrapResult(await recipeService.list(filters));

    return success(res, recipes);
  } catch (error) {
    next(error);
  }
});

recipesRouter.get('/:recipeId', optionalAuth, async (req, res, next) => {
  try {
    const recipe = unwrapResult(await recipeService.findById(req.params.recipeId), 404);
    const isOwner = req.user && recipe.authorId === req.user.id;
    const isAdmin = req.user?.role === 'ADMIN';

    if (recipe.status !== 'APPROVED' && !isOwner && !isAdmin) {
      throw new ApiError(404, 'RECIPE_NOT_AVAILABLE');
    }

    return success(res, recipe);
  } catch (error) {
    next(error);
  }
});

recipesRouter.post('/', requireAuth, async (req, res, next) => {
  try {
    const created = unwrapResult(await recipeService.create(req.user, req.body));

    return success(res, created, 202);
  } catch (error) {
    next(error);
  }
});

recipesRouter.patch('/:recipeId', requireAuth, async (req, res, next) => {
  try {
    const recipe = unwrapResult(await recipeService.findById(req.params.recipeId), 404);

    ensureCanModify(recipe.authorId, req.user);

    unwrapResult(await recipeService.update(req.params.recipeId, req.user, req.body));

    return success(res, { updated: true });
  } catch (error) {
    next(error);
  }
});

recipesRouter.delete('/:recipeId', requireAuth, async (req, res, next) => {
  try {
    const recipe = unwrapResult(await recipeService.findById(req.params.recipeId), 404);
    
    ensureCanModify(recipe.authorId, req.user);

    unwrapResult(await recipeService.delete(req.params.recipeId));

    return success(res, { deleted: true });
  } catch (error) {
    next(error);
  }
});

recipesRouter.post('/:recipeId/favorite', requireAuth, async (req, res, next) => {
  try {
    unwrapResult(await favoriteService.addToFavorites(req.user!.id, { recipeId: req.params.recipeId }));

    return success(res, { added: true }, 201);
  } catch (error) {
    next(error);
  }
});

recipesRouter.delete('/:recipeId/favorite', requireAuth, async (req, res, next) => {
  try {
    unwrapResult(await favoriteService.removeFromFavorites(req.user!.id, req.params.recipeId));
    
    return success(res, { removed: true });
  } catch (error) {
    next(error);
  }
});


recipesRouter.get('/:recipeId/isBelongsTo', requireAuth, async (req, res, next) => {
  try {
    const result = await recipeService.isRecipesBelongTo(req.user!, req.params.recipeId);

    if (!result.ok && result.error === 'RECIPE_NOT_FOUND') {
      throw new ApiError(404, 'RECIPE_NOT_FOUND');
    }

    return success(res, { isBelongsToUser: result.ok ? result.value : false });
  } catch (error) {
    next(error);
  }
});

function buildFilters(query: Record<string, unknown>): FilterRecipesDto {
  const filter: FilterRecipesDto = {};

  if (typeof query.search === 'string') {
    filter.search = query.search;
  }

  const categoryIds = normalizeQueryParam(query.category ?? query.categories);
  if (categoryIds.length > 0) {
    filter.categoryIds = categoryIds;
  }

  const tagIds = normalizeQueryParam(query.tag ?? query.tags);
  if (tagIds.length > 0) {
    filter.tagIds = tagIds;
  }

  const ingredientIds = normalizeQueryParam(query.ingredient ?? query.ingredients);
  if (ingredientIds.length > 0) {
    filter.ingredientIds = ingredientIds;
  }

  if (typeof query.sort === 'string' && isSortAllowed(query.sort)) {
    filter.sort = query.sort;
  }

  return filter;
}

function normalizeQueryParam(value: unknown): string[] {
  if (!value) { return []; }

  const raw = Array.isArray(value) ? value : String(value).split(',');

  return raw
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function isSortAllowed(value: string): value is NonNullable<FilterRecipesDto['sort']> {
  return ['popular', 'recent', 'time-asc', 'time-desc'].includes(value);
}

function ensureCanModify(authorId: string | null, user: Express.UserClaims | undefined) {
  if (!user) { throw new ApiError(401, 'UNAUTHORIZED'); }

  if (user.role === 'ADMIN') { return; }

  if (!authorId || authorId !== user.id) { throw new ApiError(403, 'FORBIDDEN'); }
}

export { recipesRouter };
