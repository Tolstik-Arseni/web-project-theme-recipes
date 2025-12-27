import { BaseEntity } from '@/modules/shared/domain/base.entity';
import { RecipeStatus } from '@/modules/recipes/domain/value-objects/recipe-status';

export interface RecipeProps {
  title: string;
  slug: string;
  description?: string | null;
  author?: string | null;
  cookingTime: number;
  servings: number;
  instructions: string;
  status: RecipeStatus;
  categoryId?: string | null;
  tags: string[];
  ingredients: string[];
  imageUrl?: string | null;
}

export class Recipe extends BaseEntity {
  constructor(
    id: string,
    createdAt: Date,
    updatedAt: Date,
    public readonly props: RecipeProps,
  ) {
    super(id, createdAt, updatedAt);
  }

  get isApproved(): boolean { return this.props.status === 'APPROVED'; }
}
