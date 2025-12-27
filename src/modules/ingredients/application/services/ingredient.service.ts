import { IngredientRepository } from '@/modules/ingredients/infrastructure/repositories/ingredient.repository';
import { UpsertIngredientDto } from '@/modules/ingredients/application/dto/upsert-ingredient.dto';

export class IngredientService {
  constructor(private readonly repository: IngredientRepository) {}

  list() {
    return this.repository.list();
  }

  create(payload: UpsertIngredientDto) {
    return this.repository.create(payload);
  }

  update(ingredientId: string, payload: UpsertIngredientDto) {
    return this.repository.update(ingredientId, payload);
  }

  delete(ingredientId: string) {
    return this.repository.delete(ingredientId);
  }
}
