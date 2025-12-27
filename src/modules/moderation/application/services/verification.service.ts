import { VerificationRepository } from '@/modules/moderation/infrastructure/repositories/verification.repository';
import { ReviewRecipeDto } from '@/modules/moderation/application/dto/review-recipe.dto';

export class VerificationService {
  constructor(private readonly repository: VerificationRepository) {}

  listPending() {
    return this.repository.listPending();
  }

  review(adminId: string, payload: ReviewRecipeDto) {
    return this.repository.review(adminId, payload);
  }
}
