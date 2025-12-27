import { TagRepository } from '@/modules/tags/infrastructure/repositories/tag.repository';
import { UpsertTagDto } from '@/modules/tags/application/dto/upsert-tag.dto';

export class TagService {
  constructor(private readonly repository: TagRepository) {}

  list() {
    return this.repository.list();
  }

  create(payload: UpsertTagDto) {
    return this.repository.create(payload);
  }

  update(tagId: string, payload: UpsertTagDto) {
    return this.repository.update(tagId, payload);
  }

  delete(tagId: string) {
    return this.repository.delete(tagId);
  }
}
