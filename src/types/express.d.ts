import type { UserRole } from '@/modules/users/domain/value-objects/user-role';

// здесь происходит расширение интерфейса Request
// с целью обеспечения возможности передачи данных
// после проверки токена и тп
declare global {
  // Это специальный прием, используемый авторами библиотек (@types/express). Они оставляют "открытым" пространство имен Express, чтобы разработчики могли его легко расширять (это называется declaration merging, или слияние объявлений). TypeScript автоматически объединяет ваши объявления с теми, что уже определены в установленных вами пакетах @types/express
  namespace Express {
    interface UserClaims {
      id: string;
      email: string;
      username: string | null;
      role: UserRole;
    }

    interface Request {
      user?: UserClaims;
    }
    // Благодаря механизму слияния объявлений, TypeScript берет стандартный интерфейс Request из библиотеки Express и добавляет к нему ваше новое поле: user?: UserClaims;
  }
}

export { };
