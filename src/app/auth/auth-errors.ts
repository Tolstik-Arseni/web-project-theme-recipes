const AUTH_ERROR_TRANSLATIONS: Record<string, string> = {
  INVALID_CREDENTIALS: 'Неверный логин или пароль.',
  INVALID_EMAIL: 'Некорректный e-mail.',
  WEAK_PASSWORD: 'Пароль должен быть сложнее.',
  PASSWORD_MISMATCH: 'Пароли не совпадают.',
  EMAIL_ALREADY_USED: 'Такой e-mail уже зарегистрирован.',
  USERNAME_ALREADY_USED: 'Такой логин уже занят.',
  ACCOUNT_CREATION_FAILED: 'Не удалось создать аккаунт. Попробуйте позже.',
  INVALID_TOKEN: 'Сессия недействительна. Войдите заново.',
  USER_NOT_FOUND: 'Пользователь не найден.',
  UNAUTHORIZED: 'Сначала авторизуйтесь.',
  FORBIDDEN: 'Недостаточно прав.',
};

export function mapAuthError(code?: string): string {
  if (!code) {
    return 'Не удалось отправить запрос! Попробуйте ещё раз';
  }

  return AUTH_ERROR_TRANSLATIONS[code] ?? 'Не удалось отправить запрос! Попробуйте ещё раз';
}
