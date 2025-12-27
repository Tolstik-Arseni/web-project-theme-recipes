import { CategoryRepository } from '@/modules/categories/infrastructure/repositories/category.repository';
import { UpsertCategoryDto } from '@/modules/categories/application/dto/upsert-category.dto';

export class CategoryService {
  constructor(private readonly repository: CategoryRepository) {}

  list() {
    return this.repository.list();
  }

  create(payload: UpsertCategoryDto) {
    return this.repository.create(payload);
  }

  update(categoryId: string, payload: UpsertCategoryDto) {
    return this.repository.update(categoryId, payload);
  }

  delete(categoryId: string) {
    return this.repository.delete(categoryId);
  }
}
