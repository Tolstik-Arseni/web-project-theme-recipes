'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import type { RecipeSummary } from '@/types/recipes';
import { getApiUrl } from '@/lib/api';
import { AdminPlusIcon, UserIcon } from '@/app/components/home/icons';
import styles from './profile.module.css';
import { RecipeGrid } from '../components/home/recipe-grid';

type UserRole = 'ADMIN' | 'USER';

type ProfilePayload = {
  id: string;
  email: string;
  username: string | null;
  role: UserRole;
  recipes: RecipeSummary[];
  favorites: RecipeSummary[];
};

type AdminCategory = { id: string; name: string; slug: string; recipes: number };
type AdminTag = { id: string; name: string; usage: number };
type AdminIngredient = { id: string; name: string; usage: number };
type AdminUser = {
  id: string;
  email: string;
  username: string | null;
  role: UserRole;
  recipes: number;
  favorites: number;
};

type AdminData = {
  pending: RecipeSummary[];
  categories: AdminCategory[];
  tags: AdminTag[];
  ingredients: AdminIngredient[];
  users: AdminUser[];
};

type DirectoryType = 'category' | 'ingredient' | 'tag';

type TabType = 'created' | 'verification' | 'categories' | 'ingredients' | 'tags' | 'users';

enum Tabs {
  Created = 'created',
  Verification = 'verification',
  Categories = 'categories',
  Ingredients = 'ingredients',
  Tags = 'tags',
  Users = 'users',
}

interface ProfileClientProps {
  profile: ProfilePayload;
  adminData?: AdminData;
}

const directoryLabels: Record<DirectoryType, string> = {
  category: 'Категория',
  ingredient: 'Ингредиент',
  tag: 'Тег',
};

const directoryPaths: Record<DirectoryType, string> = {
  category: '/v1/admin/categories',
  ingredient: '/v1/admin/ingredients',
  tag: '/v1/admin/tags',
};

const errorMessages: Record<string, string> = {
  CATEGORY_IN_USE: 'Категория используется в рецептах и не может быть удалена.',
  INGREDIENT_IN_USE: 'Ингредиент используется в рецептах и не может быть удалён.',
  TAG_IN_USE: 'Тег используется в рецептах и не может быть удалён.',
  REJECTION_REASON_REQUIRED: 'Укажите причину отклонения.',
};

const showError = (message: string, setError: (value: string) => void) => {
  setError(message);
  // if (typeof window !== 'undefined') {
  //   window.confirm(message);
  // }
};

function PendingCard({
  recipe,
  reason,
  busy,
  onReasonChange,
  onApprove,
  onReject,
}: {
  recipe: RecipeSummary;
  reason?: string;
  busy?: boolean;
  onReasonChange: (value: string) => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <div className={styles.pendingCard}>
      <Link href={`/recipes/${recipe.id}`} className={styles.pendingImageWrapper} prefetch={false}>
        {recipe.imageUrl ? (
          <Image
            src={recipe.imageUrl}
            alt={recipe.title}
            fill
            sizes="240px"
            className={styles.pendingImage}
            unoptimized
          />
        ) : (
          <div className={styles.recipeFallback}>
            {recipe.category?.name?.slice(0, 8).toUpperCase() ?? 'RECIPE'}
          </div>
        )}
      </Link>

      <div className={styles.pendingBody}>
        <div className={styles.pendingInfo}>
          <p className={styles.pendingTitle}>{recipe.title}</p>
          <p className={styles.pendingDescription}>
            {recipe.description ?? 'Описание пока не заполнено'}
          </p>
          <div className={styles.pendingMeta}>
            <span className={styles.metaPill}>{recipe.category?.name ?? 'Без категории'}</span>
            <span className={styles.metaPill}>{recipe.cookingTime} мин</span>
            {recipe.tags.slice(0, 2).map((tag) => (
              <span key={tag.id} className={styles.metaPill}>
                {tag.name}
              </span>
            ))}
          </div>
        </div>

        <div className={styles.pendingActions}>
          <button
            className={styles.primaryButton}
            type="button"
            onClick={onApprove}
            disabled={busy}
          >
            Принять
          </button>
          <div className={styles.rejectBlock}>
            <input
              className={styles.input}
              placeholder="Причина отклонения"
              value={reason ?? ''}
              onChange={(event) => onReasonChange(event.target.value)}
              disabled={busy}
            />
            <button
              className={styles.secondaryButton}
              type="button"
              onClick={onReject}
              disabled={busy}
            >
              Отклонить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DirectoryCard({
  title,
  subtitle,
  usage,
  onDelete,
  busy,
}: {
  title: string;
  subtitle: string;
  usage?: number;
  onDelete: () => void;
  busy?: boolean;
}) {
  return (
    <div className={styles.directoryCard}>
      <div>
        <p className={styles.directoryTitle}>{title}</p>
        <p className={styles.directorySubtitle}>{subtitle}</p>
      </div>
      <div className={styles.directoryFooter}>
        {typeof usage === 'number' ? (
          <span className={styles.directoryUsage}>{usage} рецептов</span>
        ) : null}
        <button className={styles.dangerButton} type="button" onClick={onDelete} disabled={busy}>
          Удалить
        </button>
      </div>
    </div>
  );
}

function UserCard({
  user,
  currentUserId,
  busy,
  onToggle,
}: {
  user: AdminUser;
  currentUserId: string;
  busy?: boolean;
  onToggle: (makeAdmin: boolean) => void;
}) {
  const isSelf = user.id === currentUserId;
  const isAdmin = user.role === 'ADMIN';

  return (
    <div className={styles.userCard}>
      <div className={styles.userRow}>
        <div className={styles.userAvatar}>
          <UserIcon />
        </div>
        <div>
          <p className={styles.userName}>{user.username ?? 'Без имени'}</p>
          <p className={styles.userEmail}>{user.email}</p>
          <p className={styles.userBadge}>{isAdmin ? 'Администратор' : 'Пользователь'}</p>
        </div>
      </div>
      <div className={styles.userStats}>
        <span>Рецептов: {user.recipes}</span>
        <span>Избранных: {user.favorites}</span>
      </div>
      <button
        className={isAdmin ? styles.secondaryButton : styles.primaryButton}
        type="button"
        disabled={isSelf || busy}
        onClick={() => onToggle(!isAdmin)}
      >
        {isAdmin ? 'Снять роль' : 'Выдать админа'}
      </button>
      {isSelf ? <p className={styles.helperText}>Нельзя менять собственную роль</p> : null}
    </div>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className={styles.emptyState}>
      <p className={styles.emptyTitle}>{title}</p>
      <p className={styles.emptyDescription}>{description}</p>
    </div>
  );
}

// "возвращает" гарантию того, что переменная value соответствует типу TabType
function isValidTabType(value: string | null): value is TabType {
  return value !== null && Object.values(Tabs).includes(value as Tabs);
}

export function ProfileClient({ profile, adminData }: ProfileClientProps) {
  return (
    <Suspense fallback={<div className={styles.page} />}>
      <ProfileClientContent
        profile={profile} adminData={adminData ?? undefined}
      />
    </Suspense>
  )
}

function ProfileClientContent({ profile, adminData }: ProfileClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAdmin = profile.role === 'ADMIN';

  useEffect(
    () => {
      if (!isAdmin || searchParams?.get('activeTab') === null) {
        router.replace(`/profile`);
        setActiveTab('created');
      }
    }, []);

  // Tabs.Created вернет конкретно строковое значение
  const initialTab = isValidTabType(searchParams?.get('activeTab')) ? searchParams?.get('activeTab') : Tabs.Created;
  const [activeTab, setActiveTab] = useState<TabType>(initialTab as TabType);

  const [pending, setPending] = useState<RecipeSummary[]>(adminData?.pending ?? []);
  const [categories, setCategories] = useState<AdminCategory[]>(adminData?.categories ?? []);
  const [ingredients, setIngredients] = useState<AdminIngredient[]>(adminData?.ingredients ?? []);
  const [tags, setTags] = useState<AdminTag[]>(adminData?.tags ?? []);
  const [users, setUsers] = useState<AdminUser[]>(adminData?.users ?? []);
  const [menuOpen, setMenuOpen] = useState(false);
  const [creationType, setCreationType] = useState<DirectoryType | null>(null);
  const [creationName, setCreationName] = useState('');
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const tabs = useMemo(() => {
    const base = [{ key: 'created', label: 'Созданные' }] as Array<{
      key:
      | 'created'
      | 'verification'
      | 'categories'
      | 'ingredients'
      | 'tags'
      | 'users';
      label: string;
    }>;

    if (isAdmin) {
      base.push(
        { key: 'verification', label: 'Верификация' },
        { key: 'categories', label: 'Категории' },
        { key: 'ingredients', label: 'Ингредиенты' },
        { key: 'tags', label: 'Теги' },
        { key: 'users', label: 'Пользователи' },
      );
    }

    return base;
  }, [isAdmin]);

  const created = useMemo(() => profile.recipes, [profile.recipes]);
  const pendingRecipes = useMemo(() => pending, [pending]);

  const clearMessages = () => {
    setError('');
    setStatus('');
  };

  const resetUi = () => {
    clearMessages();

    setMenuOpen(false);
    setCreationType(null);
    setCreationName('');
  };

  const mapError = (code?: string) => errorMessages[code ?? ''] ?? 'Не удалось выполнить действие.';

  const callApi = async <T = unknown>(path: string, options?: RequestInit) => {
    clearMessages();

    try {
      const response = await fetch(getApiUrl(path), {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        ...options,
      });

      const payload = (await response.json().catch(() => null)) as
        | { data?: T; error?: string; details?: unknown }
        | null;

      if (!response.ok) {
        showError(mapError(payload?.error), setError);
        return { ok: false, data: undefined };
      }

      return { ok: true, data: payload?.data };
    } catch (apiError) {
      console.error('Profile action failed', apiError);
      showError('Не удалось выполнить действие. Проверьте подключение и попробуйте ещё раз.', setError);
      return { ok: false, data: undefined };
    }
  };

  const handleReview = async (recipeId: string, statusValue: 'APPROVED' | 'REJECTED') => {
    clearMessages();

    if (statusValue === 'REJECTED') {
      const reason = rejectReasons[recipeId]?.trim() ?? '';

      if (!reason) {
        showError('Укажите причину отклонения.', setError);
        return;
      }
    }

    setBusy(true);
    const { ok } = await callApi(`/v1/admin/verifications/${recipeId}`, {
      method: 'POST',
      body: JSON.stringify({ status: statusValue, reason: rejectReasons[recipeId] ?? undefined }),
    });

    if (ok) {
      setPending((prev) => prev.filter((item) => item.id !== recipeId));
      setRejectReasons((prev) => {
        const next = { ...prev };
        delete next[recipeId];
        return next;
      });
      setStatus(statusValue === 'APPROVED' ? 'Рецепт одобрен' : 'Рецепт отклонён');
    }

    setBusy(false);
  };

  const handleDeleteDirectory = async (type: DirectoryType, id: string) => {
    clearMessages();

    const confirmed = window.confirm('Точно удалить элемент?');
    if (!confirmed) { return; }

    setBusy(true);
    const { ok } = await callApi(`${directoryPaths[type]}/${id}`, { method: 'DELETE' });

    if (ok) {
      const next = await callApi<Array<AdminCategory | AdminTag | AdminIngredient>>(directoryPaths[type], {
        method: 'GET',
      });

      if (next.ok && next.data) {
        if (type === 'category') { setCategories(next.data as AdminCategory[]); }
        if (type === 'ingredient') { setIngredients(next.data as AdminIngredient[]); }
        if (type === 'tag') { setTags(next.data as AdminTag[]); }
      }

      setStatus('Удалено');
    }

    setBusy(false);
  };

  const handleCreateDirectory = async () => {
    clearMessages();

    if (!creationType) { return; }

    const name = creationName.trim();
    if (name.length < 2) {
      showError('Название слишком короткое.', setError);
      return;
    }

    setBusy(true);
    const { ok } = await callApi(directoryPaths[creationType], {
      method: 'POST',
      body: JSON.stringify({ name }),
    });

    if (ok) {
      const refreshed = await callApi<Array<AdminCategory | AdminTag | AdminIngredient>>(
        directoryPaths[creationType],
        { method: 'GET' },
      );

      if (refreshed.ok && refreshed.data) {
        if (creationType === 'category') { setCategories(refreshed.data as AdminCategory[]); }
        if (creationType === 'ingredient') { setIngredients(refreshed.data as AdminIngredient[]); }
        if (creationType === 'tag') { setTags(refreshed.data as AdminTag[]); }
      }

      setStatus(`${directoryLabels[creationType]} создан`);
      setCreationName('');
      setCreationType(null);
      setMenuOpen(false);
    }

    setBusy(false);
  };

  const handleToggleAdmin = async (userId: string, makeAdmin: boolean) => {
    clearMessages();
    setBusy(true);

    const { ok } = await callApi(`/v1/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ makeAdmin }),
    });

    if (ok) {
      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, role: makeAdmin ? 'ADMIN' : 'USER' } : user,
        ),
      );
      setStatus(makeAdmin ? 'Роль назначена' : 'Роль снята');
    }

    setBusy(false);
  };

  const handleLogout = async () => {
    resetUi();
    setBusy(true);

    try {
      const response = await fetch(getApiUrl('/v1/auth/logout'), {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        showError('Не получилось выйти. Попробуйте позже.', setError);
        return;
      }

      router.replace('/auth/login');
      router.refresh();
    } catch (logoutError) {
      console.error('Logout failed', logoutError);
      showError('Произошла ошибка при выходе. Проверьте подключение.', setError);
    } finally {
      setBusy(false);
    }
  };

  const renderCreated = () => {
    if (created.length > 0) {
      return <RecipeGrid recipes={created} />;
    }

    return (
      <EmptyState
        title="Пока нет рецептов"
        description="Создайте свой первый рецепт, чтобы увидеть его здесь."
      />
    );
  };

  const renderVerification = () => {
    if (!pendingRecipes.length) {
      return (
        <EmptyState
          title="Нечего проверять"
          description="Все рецепты уже рассмотрены"
        />
      );
    }

    return (
      <div className={styles.pendingGrid}>
        {pendingRecipes.map((recipe) => (
          <PendingCard
            key={recipe.id}
            recipe={recipe}
            reason={rejectReasons[recipe.id]}
            busy={busy}
            onReasonChange={(value) =>
              setRejectReasons((prev) => ({ ...prev, [recipe.id]: value }))
            }
            onApprove={() => handleReview(recipe.id, 'APPROVED')}
            onReject={() => handleReview(recipe.id, 'REJECTED')}
          />
        ))}
      </div>
    );
  };

  const renderDirectories = (
    type: DirectoryType,
    data: Array<AdminCategory | AdminTag | AdminIngredient>,
  ) => {
    if (!data.length) {
      return (
        <EmptyState
          title="Справочник пуст"
          description="Создайте новый элемент через кнопку слева."
        />
      );
    }

    return (
      <div className={styles.directoryGrid}>
        {data.map((item) => (
          <DirectoryCard
            key={item.id}
            title={'name' in item ? item.name : ''}
            subtitle={'slug' in item ? (item.slug as string) : 'Готов к использованию'}
            usage={'recipes' in item ? item.recipes : 'usage' in item ? item.usage : undefined}
            onDelete={() => handleDeleteDirectory(type, item.id)}
            busy={busy}
          />
        ))}
      </div>
    );
  };

  const renderUsers = () => {
    if (!users.length) {
      return <EmptyState title="Нет пользователей" description="Список пока пуст." />;
    }

    return (
      <div className={styles.userGrid}>
        {users.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            currentUserId={profile.id}
            busy={busy}
            onToggle={(makeAdmin) => handleToggleAdmin(user.id, makeAdmin)}
          />
        ))}
      </div>
    );
  };

  const tabPanel = (() => {
    switch (activeTab) {
      case 'created':
        return renderCreated();
      case 'verification':
        return renderVerification();
      case 'categories':
        return renderDirectories('category', categories);
      case 'ingredients':
        return renderDirectories('ingredient', ingredients);
      case 'tags':
        return renderDirectories('tag', tags);
      case 'users':
        return renderUsers();
      default:
        return null;
    }
  })();

  return (
    <div className={styles.wrapper}>
      <div className={styles.headerRow}>
        <div className={styles.logOut}>
          <button
            className={styles.logoutButton}
            type="button"
            onClick={handleLogout}
            disabled={busy}
          >
            Выйти из аккаунта
          </button>
        </div>

        <div className={styles.profileBadge}>
          <div className={styles.avatar}>
            <UserIcon />
          </div>
          <p className={styles.profileName}>{profile.username ?? 'Вы неизвестный'}</p>
          <p className={styles.profileEmail}>{profile.email}</p>
          <p className={styles.profileRole}>{isAdmin ? 'admin' : 'user'}</p>
        </div>
      </div>

      <div className={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`${styles.tabButton} ${activeTab === tab.key ? styles.tabButtonActive : ''
              }`}
            type="button"
            onClick={() => {
              resetUi();
              setActiveTab(tab.key);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {status ? <p className={styles.statusMessage}>{status}</p> : null}
      {error ? <p className={styles.errorMessage}>{error}</p> : null}

      <div className={styles.divider} />

      <section className={styles.section}>{tabPanel}</section>

      {isAdmin ? (
        <>
          <button
            className={styles.adminFab}
            type="button"
            aria-pressed={menuOpen}
            onClick={() => {
              clearMessages();
              setMenuOpen((prev) => !prev);
              setCreationType(null);
              setCreationName('');
            }}
          >
            <AdminPlusIcon />
          </button>

          {menuOpen ? (
            <div className={styles.adminMenu}>
              <p className={styles.menuTitle}>Создать</p>
              <button
                className={styles.menuItem}
                type="button"
                onClick={() => {
                  clearMessages();
                  setCreationType('ingredient');
                }}
              >
                Ингредиент
              </button>
              <button
                className={styles.menuItem}
                type="button"
                onClick={() => {
                  clearMessages();
                  setCreationType('category');
                }}
              >
                Категорию
              </button>
              <button
                className={styles.menuItem}
                type="button"
                onClick={() => {
                  clearMessages();
                  setCreationType('tag');
                }}
              >
                Тег
              </button>
            </div>
          ) : null}

          {creationType ? (
            <div className={styles.modalOverlay}>
              <div className={styles.modal}>
                <p className={styles.modalTitle}>
                  Новый {directoryLabels[creationType].toLowerCase()}
                </p>
                <input
                  className={styles.input}
                  value={creationName}
                  onChange={(event) => setCreationName(event.target.value)}
                  placeholder="Название"
                  disabled={busy}
                />
                <div className={styles.modalActions}>
                  <button
                    className={styles.secondaryButton}
                    type="button"
                    onClick={() => {
                      clearMessages();
                      setCreationType(null);
                      setCreationName('');
                    }}
                    disabled={busy}
                  >
                    Отмена
                  </button>
                  <button
                    className={styles.primaryButton}
                    type="button"
                    onClick={handleCreateDirectory}
                    disabled={busy}
                  >
                    Создать
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
