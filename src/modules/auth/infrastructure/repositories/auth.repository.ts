import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { prisma } from '@/lib/prisma';
import { LoginDto } from '@/modules/auth/application/dto/login.dto';
import { RegisterUserDto } from '@/modules/auth/application/dto/register-user.dto';
import { Result, ok, fail } from '@/modules/shared/utils/result';
import { isEmail, isStrongPassword } from '@/lib/validation/validators';
import { hashPassword, verifyPassword } from '@/modules/auth/infrastructure/utils/password';
import { signToken } from '@/server/auth/jwt';
import { UserRole } from '@/modules/users/domain/value-objects/user-role';

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    username: string | null;
    role: UserRole;
  };
}

export class AuthRepository {
  private readonly db = prisma;

  private sanitizeEmail(email: string): string { return email.trim().toLowerCase(); }

  private buildAuthResponse(user: { id: string; email: string; username: string | null; role: UserRole }): AuthResponse {
    const token = signToken({
      sub: user.id,
      role: user.role,
    });

    return {
      token,
      user,
    };
  }

  async authenticate(payload: LoginDto): Promise<Result<AuthResponse>> {
    const email = this.sanitizeEmail(payload.email);

    if (!isEmail(email) || payload.password.trim().length === 0) {
      return fail('INVALID_CREDENTIALS');
    }

    const user = await this.db.user.findUnique({
      where: { email },
    });

    if (!user) { return fail('INVALID_CREDENTIALS'); }

    const isPasswordValid = verifyPassword(payload.password, user.passwordHash);

    if (!isPasswordValid) { return fail('INVALID_CREDENTIALS'); }

    return ok(
      this.buildAuthResponse({
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role as UserRole,
      }),
    );
  }

  async createAccount(payload: RegisterUserDto): Promise<Result<AuthResponse>> {
    const email = this.sanitizeEmail(payload.email);
    const username = payload.username?.trim() ?? null;

    if (!isEmail(email)) { return fail('INVALID_EMAIL'); }

    if (!isStrongPassword(payload.password)) { return fail('WEAK_PASSWORD'); }

    if (payload.password !== payload.confirmPassword) { return fail('PASSWORD_MISMATCH'); }

    try {
      const user = await this.db.user.create({
        data: {
          email,
          username: username && username.length > 0 ? username : null,
          passwordHash: hashPassword(payload.password),
        },
      });

      return ok(
        this.buildAuthResponse({
          id: user.id,
          email: user.email,
          username: user.username,
        role: user.role as UserRole,
      }),
    );
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
        // содержит массив названий полей (или столбцов),
        // которые вызвали нарушение уникального ограничения
        const target = error.meta?.target as string[] | undefined;

        if (target?.includes('User_email_key')) {
          return fail('EMAIL_ALREADY_USED');
        }

        if (target?.includes('User_username_key')) {
          return fail('USERNAME_ALREADY_USED');
        }
      }

      return fail('ACCOUNT_CREATION_FAILED');
    }
  }

  async invalidateSession(_token: string): Promise<Result<void>> {
    return ok(undefined);
  }
}
