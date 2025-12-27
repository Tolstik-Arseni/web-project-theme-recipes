import { BaseService } from '@/modules/shared/application/base.service';
import { AuthRepository, AuthResponse } from '@/modules/auth/infrastructure/repositories/auth.repository';
import { LoginDto } from '@/modules/auth/application/dto/login.dto';
import { RegisterUserDto } from '@/modules/auth/application/dto/register-user.dto';
import { Result } from '@/modules/shared/utils/result';

export class AuthService extends BaseService<AuthRepository> {
  constructor(repository: AuthRepository) {
    super(repository);
  }

  async login(payload: LoginDto): Promise<Result<AuthResponse>> {
    return this.repository.authenticate(payload);
  }

  async register(payload: RegisterUserDto): Promise<Result<AuthResponse>> {
    return this.repository.createAccount(payload);
  }

  async logout(sessionToken: string): Promise<Result<void>> {
    return this.repository.invalidateSession(sessionToken);
  }
}
