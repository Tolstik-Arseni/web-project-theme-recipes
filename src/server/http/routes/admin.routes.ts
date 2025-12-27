import { Router } from 'express';

import { requireAdmin, requireAuth } from '@/server/http/middlewares/auth-guard';
import { UserService } from '@/modules/users/application/services/user.service';
import { UserRepository } from '@/modules/users/infrastructure/repositories/user.repository';
import { CategoryService } from '@/modules/categories/application/services/category.service';
import { CategoryRepository } from '@/modules/categories/infrastructure/repositories/category.repository';
import { IngredientService } from '@/modules/ingredients/application/services/ingredient.service';
import { IngredientRepository } from '@/modules/ingredients/infrastructure/repositories/ingredient.repository';
import { TagService } from '@/modules/tags/application/services/tag.service';
import { TagRepository } from '@/modules/tags/infrastructure/repositories/tag.repository';
import { VerificationService } from '@/modules/moderation/application/services/verification.service';
import { VerificationRepository } from '@/modules/moderation/infrastructure/repositories/verification.repository';
import { success } from '@/server/http/responses/api-response';
import { unwrapResult } from '@/server/http/utils/result';

const adminRouter = Router();

const userService = new UserService(new UserRepository());
const userRepository = new UserRepository();
const categoryService = new CategoryService(new CategoryRepository());
const ingredientService = new IngredientService(new IngredientRepository());
const tagService = new TagService(new TagRepository());
const verificationService = new VerificationService(new VerificationRepository());

adminRouter.use(requireAuth, requireAdmin);

// Users
adminRouter.get('/users', async (_req, res, next) => {
  try {
    const users = unwrapResult(await userService.listUsers());

    return success(res, users);
  } catch (error) {
    next(error);
  }
});

adminRouter.get('/users/:userId', async (req, res, next) => {
  try {
    const profile = unwrapResult(await userService.getProfile(req.params.userId), 404);

    return success(res, profile);
  } catch (error) {
    next(error);
  }
});

adminRouter.patch('/users/:userId/role', async (req, res, next) => {
  try {
    unwrapResult(await userRepository.toggleAdminRole(req.params.userId, req.body.makeAdmin === true));

    return success(res, { updated: true });
  } catch (error) {
    next(error);
  }
});

// Categories
adminRouter.get('/categories', async (_req, res, next) => {
  try {
    const categories = unwrapResult(await categoryService.list());

    return success(res, categories);
  } catch (error) {
    next(error);
  }
});

adminRouter.post('/categories', async (req, res, next) => {
  try {
    const category = unwrapResult(await categoryService.create(req.body), 400);

    return success(res, category, 201);

  } catch (error) {
    next(error);
  }
});

adminRouter.put('/categories/:categoryId', async (req, res, next) => {
  try {
    unwrapResult(await categoryService.update(req.params.categoryId, req.body));

    return success(res, { updated: true });
  } catch (error) {
    next(error);
  }
});

adminRouter.delete('/categories/:categoryId', async (req, res, next) => {
  try {
    unwrapResult(await categoryService.delete(req.params.categoryId));

    return success(res, { deleted: true });
  } catch (error) {
    next(error);
  }
});

// Ingredients
adminRouter.get('/ingredients', async (_req, res, next) => {
  try {
    const ingredients = unwrapResult(await ingredientService.list());

    return success(res, ingredients);
  } catch (error) {
    next(error);
  }
});

adminRouter.post('/ingredients', async (req, res, next) => {
  try {
    const ingredient = unwrapResult(await ingredientService.create(req.body));

    return success(res, ingredient, 201);
  } catch (error) {
    next(error);
  }
});

adminRouter.put('/ingredients/:ingredientId', async (req, res, next) => {
  try {
    unwrapResult(await ingredientService.update(req.params.ingredientId, req.body));

    return success(res, { updated: true });
  } catch (error) {
    next(error);
  }
});

adminRouter.delete('/ingredients/:ingredientId', async (req, res, next) => {
  try {
    unwrapResult(await ingredientService.delete(req.params.ingredientId));

    return success(res, { deleted: true });
  } catch (error) {
    next(error);
  }
});

// Tags
adminRouter.get('/tags', async (_req, res, next) => {
  try {
    const tags = unwrapResult(await tagService.list());

    return success(res, tags);
  } catch (error) {
    next(error);
  }
});

adminRouter.post('/tags', async (req, res, next) => {
  try {
    const tag = unwrapResult(await tagService.create(req.body));

    return success(res, tag, 201);
  } catch (error) {
    next(error);
  }
});

adminRouter.put('/tags/:tagId', async (req, res, next) => {
  try {
    unwrapResult(await tagService.update(req.params.tagId, req.body));

    return success(res, { updated: true });
  } catch (error) {
    next(error);
  }
});

adminRouter.delete('/tags/:tagId', async (req, res, next) => {
  try {
    unwrapResult(await tagService.delete(req.params.tagId));

    return success(res, { deleted: true });
  } catch (error) {
    next(error);
  }
});

// Moderation
adminRouter.get('/verifications', async (_req, res, next) => {
  try {
    const pending = unwrapResult(await verificationService.listPending());

    return success(res, pending);
  } catch (error) {
    next(error);
  }
});

adminRouter.post('/verifications/:recipeId', async (req, res, next) => {
  try {
    unwrapResult(
      await verificationService.review(req.user!.id, {
        recipeId: req.params.recipeId,
        status: req.body.status.toUpperCase(),
        reason: req.body.reason,
      }),
    );
    
    return success(res, { reviewed: true });
  } catch (error) {
    next(error);
  }
});

export { adminRouter };
