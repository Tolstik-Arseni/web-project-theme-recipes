import { Router } from 'express';

import { optionalAuth } from '@/server/http/middlewares/auth-guard';
import { CategoryService } from '@/modules/categories/application/services/category.service';
import { CategoryRepository } from '@/modules/categories/infrastructure/repositories/category.repository';
import { IngredientService } from '@/modules/ingredients/application/services/ingredient.service';
import { IngredientRepository } from '@/modules/ingredients/infrastructure/repositories/ingredient.repository';
import { TagService } from '@/modules/tags/application/services/tag.service';
import { TagRepository } from '@/modules/tags/infrastructure/repositories/tag.repository';
import { success } from '@/server/http/responses/api-response';
import { unwrapResult } from '@/server/http/utils/result';

const directoriesRouter = Router();
const categoryService = new CategoryService(new CategoryRepository());
const ingredientService = new IngredientService(new IngredientRepository());
const tagService = new TagService(new TagRepository());

directoriesRouter.use(optionalAuth);

directoriesRouter.get('/categories', async (_req, res, next) => {
  try {
    const categories = unwrapResult(await categoryService.list());

    return success(res, categories);
  } catch (error) {
    next(error);
  }
});

directoriesRouter.get('/ingredients', async (_req, res, next) => {
  try {
    const ingredients = unwrapResult(await ingredientService.list());

    return success(res, ingredients);
  } catch (error) {
    next(error);
  }
});

directoriesRouter.get('/tags', async (_req, res, next) => {
  try {
    const tags = unwrapResult(await tagService.list());
    
    return success(res, tags);
  } catch (error) {
    next(error);
  }
});

export { directoriesRouter };
