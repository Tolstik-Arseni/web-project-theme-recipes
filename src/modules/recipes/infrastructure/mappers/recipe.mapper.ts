import { Prisma } from '@prisma/client';

export type RecipeWithRelations = Prisma.RecipeGetPayload<{
  include: {
    category: true;
    tags: { include: { tag: true } };
    ingredients: { include: { ingredient: true } };
    author: { select: { id: true; username: true; email: true } };
    images: true;
  };
}>;

export class RecipeMapper {
  static toSummary(recipe: RecipeWithRelations) {
    const [coverImage] = [...recipe.images].sort(
      (a, b) => (a.position ?? 0) - (b.position ?? 0),
    );

    return {
      id: recipe.id,
      slug: recipe.slug,
      title: recipe.title,
      description: recipe.shortDescription,
      authorId: recipe.authorId,
      authorName: recipe.author?.username ?? null,
      cookingTime: recipe.timeMinutes,
      servings: recipe.servings,
      status: recipe.status,
      category: recipe.category
        ? {
            id: recipe.category.id,
            name: recipe.category.name,
            slug: recipe.category.slug,
          }
        : null,
      tags: recipe.tags.map((tag) => ({ id: tag.tagId, name: tag.tag.name })),
      ingredients: recipe.ingredients.map((item) => ({
        id: item.ingredientId,
        name: item.ingredient.name,
      })),
      imageUrl: coverImage?.url ?? null,
    };
  }

  static toDetails(recipe: RecipeWithRelations) {
    return {
      ...this.toSummary(recipe),
      instructions: recipe.instructions,
      rejectionReason: recipe.rejectionReason,
      ingredients: [...recipe.ingredients]
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map((ingredient) => ({
          id: ingredient.ingredientId,
          name: ingredient.ingredient.name,
          quantity: ingredient.quantity,
          unit: ingredient.unit,
        })),
    };
  }
}
