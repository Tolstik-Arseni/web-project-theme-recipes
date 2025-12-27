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

const apiRegisterUrl = getApiUrl('/v1/auth/register');

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className={styles.page} />}>
      <RegisterPageContent />
    </Suspense>
  );
}

function RegisterPageContent() {
  const router = useRouter();

  const searchParams = useSearchParams();
  const nextPath = searchParams?.get('next') ?? undefined;
  const loginHref = useMemo(
    () => `/auth/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ''}`,
    [nextPath],
  );

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.username.trim() || !form.email.trim() || !form.password.trim() || !form.confirmPassword.trim()) {
      setError('Заполните все поля!');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Пароли не совпадают!');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch(apiRegisterUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
          confirmPassword: form.confirmPassword,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { error?: string } | null;
        setError(mapAuthError(payload?.error));
        setIsSubmitting(false);
        return;
      }

      const redirectTo = nextPath && nextPath.startsWith('/') ? nextPath : '/';
      router.replace(redirectTo);
    } catch (fetchError) {
      console.error('Register request failed', fetchError);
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
                label="Логин"
                name="username"
                autoComplete="username"
                required
                value={form.username}
                onChange={(value) => setForm((prev) => ({ ...prev, username: value }))}
              />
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
                autoComplete="new-password"
                required
                value={form.password}
                onChange={(value) => setForm((prev) => ({ ...prev, password: value }))}
              />
              <AuthInput
                label="Повторите пароль"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={form.confirmPassword}
                onChange={(value) => setForm((prev) => ({ ...prev, confirmPassword: value }))}
              />
            </div>

            {error ? <div className={styles.error} role="alert">{error}</div> : null}

            <div className={styles.buttons}>
              <button className={styles.primaryButton} type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Регистрируем...' : 'Зарегистрироваться'}
              </button>
              <Link href={loginHref} className={styles.secondaryButton}>
                Уже есть аккаунт
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
