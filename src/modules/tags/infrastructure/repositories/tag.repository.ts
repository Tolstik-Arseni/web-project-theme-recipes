import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { prisma } from '@/lib/prisma';
import { UpsertTagDto } from '@/modules/tags/application/dto/upsert-tag.dto';
import { Result, ok, fail } from '@/modules/shared/utils/result';
import { validateName, normalize } from '@/modules/shared/utils/validators';

export class TagRepository {
  private readonly db = prisma;

  private strongNormalize(name: string) {
    const normalizeName = normalize(name);

    if (normalizeName.length === 0) { return ""; }

    if (normalizeName.charAt(0) !== '#') { return "#" + normalizeName.toLocaleLowerCase(); }

    return normalizeName;
  }

  async list(): Promise<Result<Array<{ id: string; name: string; usage: number }>>> {
    const tags = await this.db.tag.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        _count: { select: { recipes: true } },
      },
    });

    return ok(
      tags.map((tag) => ({
        id: tag.id,
        name: tag.name,
        usage: tag._count.recipes,
      })),
    );
  }

  async create(payload: UpsertTagDto): Promise<Result<{ id: string }>> {
    payload.name = this.strongNormalize(payload.name);

    if (!validateName(payload.name)) { return fail('TAG_NAME_INVALID'); }

    try {
      const tag = await this.db.tag.create({
        data: { name: payload.name },
        select: { id: true },
      });

      return ok({ id: tag.id });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
        return fail('TAG_NAME_EXISTS');
      }

      return fail('TAG_CREATE_FAILED');
    }
  }

  async update(tagId: string, payload: UpsertTagDto): Promise<Result<void>> {
    payload.name = this.strongNormalize(payload.name);
    
    if (!validateName(payload.name)) { return fail('TAG_NAME_INVALID'); }

    try {
      await this.db.tag.update({
        where: { id: tagId },
        data: { name: payload.name },
      });

      return ok(undefined);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2025') { return fail('TAG_NOT_FOUND'); }

        if (error.code === 'P2002') { return fail('TAG_NAME_EXISTS'); }
      }

      return fail('TAG_UPDATE_FAILED');
    }
  }

  async delete(tagId: string): Promise<Result<void>> {
    const usageCount = await this.db.recipeTag.count({
      where: { tagId },
    });

    if (usageCount > 0) { return fail('TAG_IN_USE'); }

    try {
      await this.db.tag.delete({ where: { id: tagId } });
      
      return ok(undefined);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
        return fail('TAG_NOT_FOUND');
      }

      return fail('TAG_DELETE_FAILED');
    }
  }
}
