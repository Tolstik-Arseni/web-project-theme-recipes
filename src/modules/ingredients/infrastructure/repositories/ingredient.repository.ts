import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { prisma } from '@/lib/prisma';
import { UpsertIngredientDto } from '@/modules/ingredients/application/dto/upsert-ingredient.dto';
import { Result, ok, fail } from '@/modules/shared/utils/result';
import { validateName, normalize } from '@/modules/shared/utils/validators';

export class IngredientRepository {
  private readonly db = prisma;

  async list(): Promise<Result<Array<{ id: string; name: string; usage: number }>>> {
    const ingredients = await this.db.ingredient.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        _count: { select: { recipes: true } },
      },
    });

    return ok(
      ingredients.map((ingredient) => ({
        id: ingredient.id,
        name: ingredient.name,
        usage: ingredient._count.recipes,
      })),
    );
  }

  async create(payload: UpsertIngredientDto): Promise<Result<{ id: string }>> {
    payload.name = normalize(payload.name);
    
    if (!validateName(payload.name)) { return fail('INGREDIENT_NAME_INVALID'); }

    try {
      const ingredient = await this.db.ingredient.create({
        data: { name: payload.name },
        select: { id: true },
      });

      return ok({ id: ingredient.id });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
        return fail('INGREDIENT_NAME_EXISTS');
      }

      return fail('INGREDIENT_CREATE_FAILED');
    }
  }

  async update(ingredientId: string, payload: UpsertIngredientDto): Promise<Result<void>> {
    payload.name = normalize(payload.name);
    
    if (!validateName(payload.name)) { return fail('INGREDIENT_NAME_INVALID'); }

    try {
      await this.db.ingredient.update({
        where: { id: ingredientId },
        data: { name: payload.name },
      });

      return ok(undefined);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          return fail('INGREDIENT_NOT_FOUND');
        }

        if (error.code === 'P2002') {
          return fail('INGREDIENT_NAME_EXISTS');
        }
      }

      return fail('INGREDIENT_UPDATE_FAILED');
    }
  }

  async delete(ingredientId: string): Promise<Result<void>> {
    const usageCount = await this.db.recipeIngredient.count({
      where: { ingredientId },
    });

    if (usageCount > 0) { return fail('INGREDIENT_IN_USE'); }

    try {
      await this.db.ingredient.delete({ where: { id: ingredientId } });
      return ok(undefined);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
        return fail('INGREDIENT_NOT_FOUND');
      }

      return fail('INGREDIENT_DELETE_FAILED');
    }
  }
}
