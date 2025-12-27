import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { prisma } from '@/lib/prisma';
import { UpsertCategoryDto } from '@/modules/categories/application/dto/upsert-category.dto';
import { Result, ok, fail } from '@/modules/shared/utils/result';
import { ensureUniqueSlug } from '@/modules/shared/utils/slug';
import { validateName, normalize } from '@/modules/shared/utils/validators';

export class CategoryRepository {
  private readonly db = prisma;

  async list(): Promise<Result<Array<{ id: string; name: string; slug: string; recipes: number }>>> {
    const categories = await this.db.category.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        _count: { select: { recipes: true } },
      },
    });

    return ok(
      categories.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        recipes: category._count.recipes,
      })),
    );
  }

  async create(payload: UpsertCategoryDto): Promise<Result<{ id: string }>> {
    payload.name = normalize(payload.name);

    if (!validateName(payload.name)) { return fail('CATEGORY_NAME_INVALID'); }

    try {
      const slug = await ensureUniqueSlug(payload.name, async (candidate) => {
        const count = await this.db.category.count({ where: { slug: candidate } });
        return count > 0;
      });

      const category = await this.db.category.create({
        data: {
          name: payload.name,
          slug,
        },
        select: { id: true },
      });

      return ok({ id: category.id });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
        return fail('CATEGORY_NAME_EXISTS');
      }

      return fail('CATEGORY_CREATE_FAILED');
    }
  }

  async update(categoryId: string, payload: UpsertCategoryDto): Promise<Result<void>> {
    payload.name = normalize(payload.name);
    
    if (!validateName(payload.name)) { return fail('CATEGORY_NAME_INVALID'); }

    payload.name = normalize(payload.name);

    try {
      const slug = await ensureUniqueSlug(payload.name, async (candidate) => {
        const count = await this.db.category.count({
          where: { slug: candidate, NOT: { id: categoryId } },
        });
        return count > 0;
      });

      const updated = await this.db.category.update({
        where: { id: categoryId },
        data: {
          name: payload.name,
          slug,
        },
      });

      if (!updated) { return fail('CATEGORY_NOT_FOUND'); }

      return ok(undefined);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
        return fail('CATEGORY_NOT_FOUND');
      }

      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
        return fail('CATEGORY_NAME_EXISTS');
      }

      return fail('CATEGORY_UPDATE_FAILED');
    }
  }

  async delete(categoryId: string): Promise<Result<void>> {
    const recipeCount = await this.db.recipe.count({
      where: { categoryId },
    });

    if (recipeCount > 0) { return fail('CATEGORY_IN_USE'); }

    try {
      await this.db.category.delete({ where: { id: categoryId } });
      return ok(undefined);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
        return fail('CATEGORY_NOT_FOUND');
      }

      return fail('CATEGORY_DELETE_FAILED');
    }
  }
}
