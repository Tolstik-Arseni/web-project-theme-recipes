"use client";

import { Istok_Web } from 'next/font/google';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState, type FormEvent } from 'react';
import { getApiUrl } from '@/lib/api';
import { mapAuthError } from '@/app/auth/auth-errors';
import { AuthInput } from '@/app/auth/components/auth-input';
import { ArrowIcon } from '@/app/components/home/icons';
import styles from '../auth.module.css';

const istok = Istok_Web({ subsets: ['latin', 'cyrillic'], weight: ['400', '700'] });

const apiLoginUrl = getApiUrl('/v1/auth/login');

export default function LoginPage() {
  return (
    <Suspense fallback={<div className={styles.page} />}>
      <LoginPageContent />
    </Suspense>
  );
}

function LoginPageContent() {
  const router = useRouter();

  const searchParams = useSearchParams();
  const nextPath = searchParams?.get('next') ?? undefined;

  const registerHref = useMemo(
    () => `/auth/register${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ''}`,
    [nextPath],
  );
  // useMemo - кэширует результат вычисления и пересчитывает его только тогда,
  // когда изменится одна из его зависимостей

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.email.trim() || !form.password.trim()) {
      setError('Заполните все поля!');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch(apiLoginUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { error?: string } | null;
        setError(mapAuthError(payload?.error));
        setIsSubmitting(false);
        return;
      }

      const redirectTo = nextPath && nextPath.startsWith('/') ? nextPath : '/';
      router.replace(redirectTo); // перенаправления пользователя без добавления текущей страницы в историю браузера
    } catch (fetchError) {
      console.error('Login request failed', fetchError);
      setError('Не удалось отправить запрос! Проверьте соединение и повторите попытку');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`${styles.page} ${istok.className}`}>
      <div className={styles.card}>
        <div className={styles.cardContent}>
          <Link href="/" className={styles.backRow}>
            <ArrowIcon />
            <span>Обратно</span>
          </Link>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.fields}>
              <AuthInput
                label="Почта"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(value) => setForm((prev) => ({ ...prev, email: value }))}
              />
              <AuthInput
                label="Пароль"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={form.password}
                onChange={(value) => setForm((prev) => ({ ...prev, password: value }))}
              />
            </div>

            {error ? <div className={styles.error} role="alert">{error}</div> : null}

            <div className={styles.buttons}>
              <button className={styles.primaryButton} type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Входим...' : 'Войти'}
              </button>
              <Link href={registerHref} className={styles.secondaryButton}>
                Зарегистрироваться
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
