import { Prisma, RecipeStatus, Role } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { prisma } from '@/lib/prisma';

import { CreateRecipeDto } from '@/modules/recipes/application/dto/create-recipe.dto';
import { UpdateRecipeDto } from '@/modules/recipes/application/dto/update-recipe.dto';
import { FilterRecipesDto } from '@/modules/recipes/application/dto/filter-recipes.dto';
import { Result, ok, fail } from '@/modules/shared/utils/result';
import { ensureUniqueSlug } from '@/modules/shared/utils/slug';
import { RecipeMapper, RecipeWithRelations } from '@/modules/recipes/infrastructure/mappers/recipe.mapper';

const recipeInclude = {
  category: true,
  tags: { include: { tag: true } },
  ingredients: { include: { ingredient: true } },
  author: { select: { id: true, username: true, email: true } },
  images: true,
};

export class RecipeRepository {
  private readonly db = prisma;

  private normalizeIds(items?: string[]): string[] {
    if (!items) { return []; }

    return Array.from(
      new Set(
        items
          .map((item) => item.trim())
          .filter((item) => item.length > 0),
      ),
    );
  }

  private validateCreatePayload(payload: CreateRecipeDto): string | null {
    if (!payload.title || payload.title.trim().length < 3) {
      return 'TITLE_INVALID';
    }

    if (!payload.instructions || payload.instructions.trim().length < 20) {
      return 'INSTRUCTIONS_INVALID';
    }

    if (!Number.isFinite(payload.cookingTime) || payload.cookingTime <= 0) {
      return 'COOKING_TIME_INVALID';
    }

    if (!Number.isFinite(payload.servings) || payload.servings <= 0) {
      return 'SERVINGS_INVALID';
    }

    if (!payload.ingredients || this.normalizeIds(payload.ingredients.map((items) => items.ingredientId)).length === 0) {
      return 'INGREDIENTS_REQUIRED';
    }

    return null;
  }

  private validateUpdatePayload(payload: UpdateRecipeDto): string | null {
    if (payload.title && payload.title.trim().length < 3) {
      return 'TITLE_INVALID';
    }

    if (payload.instructions && payload.instructions.trim().length < 20) {
      return 'INSTRUCTIONS_INVALID';
    }

    if (payload.cookingTime !== undefined && (!Number.isFinite(payload.cookingTime) || payload.cookingTime <= 0)) {
      return 'COOKING_TIME_INVALID';
    }

    if (payload.servings !== undefined && (!Number.isFinite(payload.servings) || payload.servings <= 0)) {
      return 'SERVINGS_INVALID';
    }

    if (payload.ingredients && this.normalizeIds(payload.ingredients.map((items) => items.ingredientId)).length === 0) {
      return 'INGREDIENTS_REQUIRED';
    }

    return null;
  }

  async listWithFilters(filters?: FilterRecipesDto) {
    // объект типа RecipeWhereInput генерирует сама Prisma
    const where: Prisma.RecipeWhereInput = {
      isDeleted: false,
    };

    if (filters?.authorId) {
      where.authorId = filters.authorId;
    } else {
      where.status = RecipeStatus.APPROVED;
    }

    if (filters?.search) { 
      // WHERE title ILIKE '%строка%' (insensitive - бесчувственный)
      where.title = { contains: filters.search.trim(), mode: 'insensitive' };
    }

    const categoryIds = this.normalizeIds(filters?.categoryIds);
    if (categoryIds.length > 0) {
      // WHERE categoryId IN ('id1', 'id2', 'id3')
      where.categoryId = { in: categoryIds };
    }

    const tagIds = this.normalizeIds(filters?.tagIds);
    if (tagIds.length > 0) {
      // EXISTS в SQL 
      where.tags = { some: { tagId: { in: tagIds } } };
    }

    const ingredientIds = this.normalizeIds(filters?.ingredientIds);
    if (ingredientIds.length > 0) {
      where.ingredients = { some: { ingredientId: { in: ingredientIds } } };
    }

    const desc: Prisma.SortOrder = 'desc';
    // сортировка по полям Recipe или по связанным данным
    let orderBy: Prisma.RecipeOrderByWithRelationInput[] = [{ createdAt: desc }];

    switch (filters?.sort) {
      case 'popular':
        orderBy = [{ favorites: { _count: desc } }, { createdAt: desc }];
        break;
      case 'time-asc':
        orderBy = [{ timeMinutes: 'asc' }, { createdAt: desc }];
        break;
      case 'time-desc':
        orderBy = [{ timeMinutes: 'desc' }, { createdAt: desc }];
        break;
      case 'recent':
      default:
        orderBy = [{ createdAt: desc }];
        break;
    }

    const recipes = await this.db.recipe.findMany({
      where,
      orderBy,
      include: recipeInclude,
    });

    return ok(
      recipes.map((recipe) => RecipeMapper.toSummary(recipe as RecipeWithRelations)),
    );
    // приведение типов нужно, чтобы TypeScript не ругался
  }

  async findById(recipeId: string) {
    const recipe = await this.db.recipe.findFirst({
      where: { id: recipeId, isDeleted: false },
      include: recipeInclude,
    });

    if (!recipe) { return fail('RECIPE_NOT_FOUND'); }

    return ok(RecipeMapper.toDetails(recipe as RecipeWithRelations));
  }

  async queueCreation(author: Express.UserClaims | undefined, payload: CreateRecipeDto): Promise<Result<{ recipeId: string }>> {
    const validationError = this.validateCreatePayload(payload);

    if (validationError) { return fail(validationError); }

    const ingredientIds = this.normalizeIds(payload.ingredients.map((items) => items.ingredientId));
    const tagIds = this.normalizeIds(payload.tags);
    const categoryId =
      payload.categoryId === undefined ? undefined
        : payload.categoryId && payload.categoryId.trim().length > 0
          ? payload.categoryId.trim()
          : null;

    try {
      const recipeId = await this.db.$transaction(async (tx: Prisma.TransactionClient) => {
        if (ingredientIds.length > 0) {
          const ingredientCount = await tx.ingredient.count({
            where: { id: { in: ingredientIds } },
          });

          if (ingredientCount !== ingredientIds.length) {
            throw new Error('INGREDIENT_NOT_FOUND');
          }
        }

        if (tagIds.length > 0) {
          const tagCount = await tx.tag.count({
            where: { id: { in: tagIds } },
          });

          if (tagCount !== tagIds.length) {
            throw new Error('TAG_NOT_FOUND');
          }
        }

        if (typeof categoryId === 'string') {
          const exists = await tx.category.findUnique({ where: { id: categoryId } });

          if (!exists) {
            throw new Error('CATEGORY_NOT_FOUND');
          }
        }

        const slug = await ensureUniqueSlug(payload.title, async (candidate) => {
          const count = await tx.recipe.count({ where: { slug: candidate } });
          return count > 0;
        });

        const recipe = await tx.recipe.create({
          data: {
            title: payload.title.trim(),
            slug,
            shortDescription: payload.description?.trim() ?? null,
            instructions: payload.instructions.trim(),
            timeMinutes: payload.cookingTime,
            servings: payload.servings,
            categoryId: categoryId ?? null,
            authorId: author!.id,
            status: author!.role !== Role.ADMIN ? RecipeStatus.PENDING : RecipeStatus.APPROVED,
            rejectionReason: null,
            tags:
              tagIds.length > 0
                ? {
                    create: tagIds.map((tagId) => ({ tagId })),
                  }
                : undefined,
            ingredients: {
              create: payload.ingredients.map((item, index) => ({
                ingredientId: item.ingredientId,
                quantity: item.quantity,
                unit: item.unit,
                position: index,
              })),
            },
            images: payload.imageUrl
              ? {
                  create: [{ url: payload.imageUrl, position: 0 }],
                }
              : undefined,
          },
          select: { id: true },
        });

        return recipe.id;
      });

      return ok({ recipeId });
    } catch (error) {
      if (error instanceof Error && error.message.endsWith('_NOT_FOUND')) {
        return fail(error.message);
      }

      return fail('RECIPE_CREATE_FAILED');
    }
  }

  async updateRecipe(recipeId: string, author: Express.UserClaims | undefined, payload: UpdateRecipeDto): Promise<Result<void>> {
    const validationError = this.validateUpdatePayload(payload);

    if (validationError) { return fail(validationError); }
 
    const ingredientIds = this.normalizeIds(payload.ingredients?.map((items) => items.ingredientId));
    const tagIds = this.normalizeIds(payload.tags);
    const categoryId =
      payload.categoryId === undefined ? undefined
        : payload.categoryId && payload.categoryId.trim().length > 0
          ? payload.categoryId.trim()
          : null;

    try {
      await this.db.$transaction(async (tx: Prisma.TransactionClient) => {
        const recipe = await tx.recipe.findFirst({
          where: { id: recipeId, isDeleted: false },
          include: {
            tags: true,
            ingredients: true,
          },
        });

        if (!recipe) { throw new Error('RECIPE_NOT_FOUND'); }

        if (ingredientIds.length > 0) {
          const ingredientCount = await tx.ingredient.count({
            where: { id: { in: ingredientIds } },
          });

          if (ingredientCount !== ingredientIds.length) {
            throw new Error('INGREDIENT_NOT_FOUND');
          }
        }

        if (tagIds.length > 0) {
          const tagCount = await tx.tag.count({
            where: { id: { in: tagIds } },
          });

          if (tagCount !== tagIds.length) {
            throw new Error('TAG_NOT_FOUND');
          }
        }

        if (categoryId) {
          const exists = await tx.category.findUnique({ where: { id: categoryId } });

          if (!exists) {
            throw new Error('CATEGORY_NOT_FOUND');
          }
        }

        let slug = recipe.slug;
        if (payload.title && payload.title.trim() !== recipe.title) {
          slug = await ensureUniqueSlug(payload.title, async (candidate) => {
            const count = await tx.recipe.count({
              where: { slug: candidate, NOT: { id: recipeId } },
            });
            return count > 0;
          });
        }

        await tx.recipe.update({
          where: { id: recipeId },
          data: {
            title: payload.title?.trim(),
            slug,
            shortDescription: payload.description?.trim() ?? null,
            instructions: payload.instructions?.trim(),
            timeMinutes: payload.cookingTime,
            servings: payload.servings,
            categoryId: categoryId === undefined ? undefined : categoryId, // или поле не поменял, или убрал вообще
            status: author!.role !== Role.ADMIN ? RecipeStatus.PENDING : RecipeStatus.APPROVED,
            rejectionReason: null,
            tags:
              payload.tags !== undefined
                ? {
                    deleteMany: {},
                    create: tagIds.map((tagId) => ({ tagId })),
                  }
                : undefined,
            ingredients:
              payload.ingredients !== undefined
                ? {
                    deleteMany: {},
                    create: payload.ingredients.map((item, index) => ({
                      ingredientId: item.ingredientId,
                      quantity: item.quantity,
                      unit: item.unit,
                      position: index,
                    })),
                  }
                : undefined,
            images:
              payload.imageUrl !== undefined
                ? {
                    deleteMany: {},
                    create:
                      payload.imageUrl && payload.imageUrl.trim().length > 0
                        ? [{ url: payload.imageUrl, position: 0 }]
                        : [],
                  }
                : undefined,
          },
        });
      });

      return ok(undefined);
    } catch (error) {
      if (error instanceof Error && error.message.endsWith('_NOT_FOUND')) {
        return fail(error.message);
      }

      return fail('RECIPE_UPDATE_FAILED');
    }
  }

  async softDelete(recipeId: string): Promise<Result<void>> {
    try {
      await this.db.recipe.update({
        where: { id: recipeId },
        data: { status: RecipeStatus.PENDING, isDeleted: true },
      });

      return ok(undefined);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
        return fail('RECIPE_NOT_FOUND');
      }

      return fail('RECIPE_DELETE_FAILED');
    }
  }

  async isUsersRecipes(
    userId: string,
    recipeId: string,
   ) {
    const recipe = await this.db.recipe.findFirst({
      where: { id: recipeId, isDeleted: false },
      select: { id: true, authorId: true },
    });

    if (!recipe) { return fail('RECIPE_NOT_FOUND'); }

    return ok(recipe.authorId === userId);
  }

}
