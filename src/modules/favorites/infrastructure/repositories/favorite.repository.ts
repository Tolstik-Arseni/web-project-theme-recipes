import { RecipeStatus } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { prisma } from '@/lib/prisma';
import { Result, ok, fail } from '@/modules/shared/utils/result';
import { RecipeMapper, RecipeWithRelations } from '@/modules/recipes/infrastructure/mappers/recipe.mapper';

export class FavoriteRepository {
  private readonly db = prisma;

  async link(userId: string, recipeId: string): Promise<Result<void>> {
    try {
      await this.db.favorite.create({
        data: { userId, recipeId },
      });

      return ok(undefined);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') { return ok(undefined); }

        if (error.code === 'P2003') { return fail('RECIPE_NOT_FOUND'); }
      }

      return fail('FAVORITE_CREATE_FAILED');
    }
  }

  async unlink(userId: string, recipeId: string): Promise<Result<void>> {
    try {
      await this.db.favorite.delete({
        where: { userId_recipeId: { userId, recipeId } },
      });

      return ok(undefined);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
        return ok(undefined);
      }

      return fail('FAVORITE_DELETE_FAILED');
    }
  }

  async listByUser(userId: string) {
    const favorites = await this.db.favorite.findMany({
      where: { 
        userId,
        recipe: { status: RecipeStatus.APPROVED, isDeleted: false },
      },
      include: {
        recipe: {
          include: {
            category: true,
            tags: { include: { tag: true } },
            ingredients: { include: { ingredient: true } },
            author: { select: { id: true, username: true, email: true } },
            images: true,
          },
        },
      },
      orderBy: { recipe: { createdAt: 'desc' } },
    });

    return ok(
      favorites.map((favorite) =>
        RecipeMapper.toSummary(favorite.recipe as RecipeWithRelations),
      ),
    );
  }
}
