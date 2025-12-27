import { Prisma } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { prisma } from '@/lib/prisma';
import { UpdateProfileDto } from '@/modules/users/application/dto/update-profile.dto';
import { Result, ok, fail } from '@/modules/shared/utils/result';
import { RecipeMapper, RecipeWithRelations } from '@/modules/recipes/infrastructure/mappers/recipe.mapper';
import { isEmail } from '@/lib/validation/validators';

export class UserRepository {
  private readonly db = prisma;

  async findProfile(userId: string) {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      include: {
        recipes: {
          where: { isDeleted: false },
          orderBy: { createdAt: 'desc' },
          include: {
            category: true,
            tags: { include: { tag: true } },
            ingredients: { include: { ingredient: true } },
            author: { select: { id: true, username: true, email: true } },
            images: true,
          },
        },
        favorites: {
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
        },
      },
    });

    if (!user) { return fail('USER_NOT_FOUND'); }

    return ok({
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      recipes: user.recipes.map((recipe) =>
        RecipeMapper.toSummary(recipe as RecipeWithRelations),
      ),
      favorites: user.favorites.map((favorite) =>
        RecipeMapper.toSummary(favorite.recipe as RecipeWithRelations),
      ),
    });
  }

  async updateProfile(userId: string, payload: UpdateProfileDto): Promise<Result<void>> {
    const updates: Prisma.UserUpdateInput = {};

    if (payload.email) {
      const email = payload.email.trim().toLowerCase();

      if (!isEmail(email)) { return fail('INVALID_EMAIL'); }

      updates.email = email;
    }

    if (payload.name) {
      const username = payload.name.trim();

      if (username.length < 3) { return fail('INVALID_USERNAME'); }

      updates.username = username;
    }

    if (Object.keys(updates).length === 0) {
      return ok(undefined);
    }

    try {
      await this.db.user.update({
        where: { id: userId },
        data: updates,
      });

      return ok(undefined);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          return fail('USER_NOT_FOUND');
        }

        if (error.code === 'P2002') {
          return fail('USER_FIELD_NOT_UNIQUE');
        }
      }

      return fail('PROFILE_UPDATE_FAILED');
    }
  }

  async list() {
    const users = await this.db.user.findMany({
      orderBy: { email: 'asc' },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        _count: {
          select: {
            recipes: true,
            favorites: true,
          },
        },
      },
    });

    return ok(
      users.map((user) => ({
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        recipes: user._count.recipes,
        favorites: user._count.favorites,
      })),
    );
  }

  async toggleAdminRole(userId: string, makeAdmin: boolean): Promise<Result<void>> {
    try {
      await this.db.user.update({
        where: { id: userId },
        data: { role: makeAdmin ? 'ADMIN' : 'USER' },
      });

      return ok(undefined);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
        return fail('USER_NOT_FOUND');
      }

      return fail('USER_ROLE_UPDATE_FAILED');
    }
  }
}
