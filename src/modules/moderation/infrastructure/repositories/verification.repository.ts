import { Prisma, RecipeStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { ReviewRecipeDto } from '@/modules/moderation/application/dto/review-recipe.dto';
import { Result, ok, fail } from '@/modules/shared/utils/result';
import { RecipeMapper, RecipeWithRelations } from '@/modules/recipes/infrastructure/mappers/recipe.mapper';

const includeRelations = {
  category: true,
  tags: { include: { tag: true } },
  ingredients: { include: { ingredient: true } },
  author: { select: { id: true, username: true, email: true } },
  images: true,
};

export class VerificationRepository {
  private readonly db = prisma;

  async listPending() {
    const recipes = await this.db.recipe.findMany({
      where: {
        status: RecipeStatus.PENDING,
        isDeleted: false,
      },
      orderBy: { createdAt: 'asc' },
      include: includeRelations,
    });

    return ok(
      recipes.map((recipe) => RecipeMapper.toSummary(recipe as RecipeWithRelations)),
    );
  }

  async review(_adminId: string, payload: ReviewRecipeDto): Promise<Result<void>> {
    if (payload.status === 'REJECTED' && (!payload.reason || payload.reason.trim().length === 0)) {
      return fail('REJECTION_REASON_REQUIRED');
    }

    if (!['APPROVED', 'REJECTED'].includes(payload.status)) {
      return fail('STATUS_NOT_SUPPORTED');
    }

    try {
      await this.db.$transaction(async (tx) => {
        const recipe = await tx.recipe.findFirst({
          where: {
            id: payload.recipeId,
            isDeleted: false,
          },
        });

        if (!recipe) { throw new Error('RECIPE_NOT_FOUND'); }

        await tx.recipe.update({
          where: { id: payload.recipeId },
          data: {
            status: payload.status as RecipeStatus,
            rejectionReason: payload.status === 'REJECTED' ? payload.reason?.trim() ?? null : null,
            updatedAt: new Date(),
          },
        });
      });

      return ok(undefined);
    } catch (error) {
      if (error instanceof Error && error.message === 'RECIPE_NOT_FOUND') {
        return fail('RECIPE_NOT_FOUND');
      }

      return fail('RECIPE_REVIEW_FAILED');
    }
  }
}
