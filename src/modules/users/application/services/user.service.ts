import { BaseService } from '@/modules/shared/application/base.service';
import { UserRepository } from '@/modules/users/infrastructure/repositories/user.repository';
import { UpdateProfileDto } from '@/modules/users/application/dto/update-profile.dto';

export class UserService extends BaseService<UserRepository> {
  constructor(repository: UserRepository) {
    super(repository);
  }

  async getProfile(userId: string) {
    return this.repository.findProfile(userId);
  }

  async updateProfile(userId: string, payload: UpdateProfileDto) {
    return this.repository.updateProfile(userId, payload);
  }

  async listUsers() {
    return this.repository.list();
  }
}
