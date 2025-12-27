# Recipe Hub Backend

Модульная система для обмена рецептами: PostgreSQL + Prisma на уровне данных и Express.js в роли основного API. Next.js остаётся в проекте только как набор заглушек, чтобы позже собрать новый интерфейс — весь текущий фронтенд и дизайн удалены.

## Стек
- Node.js 20+, Express 5, Helmet, CORS, Cookie Parser.
- Prisma ORM + PostgreSQL.
- JWT-аутентификация (собственная реализация HS256).
- Next.js 16 (только статические страницы-заглушки).

## Структура
```
├─ prisma/                # схема и миграции БД
├─ src/
│  ├─ app/                # пустые Next.js страницы с подсказками
│  ├─ modules/            # доменные модули (auth, recipes, moderation и т.д.)
│  └─ server/             # Express-приложение, middleware, роуты
└─ docs/algorithms.md     # два обязательных алгоритма бизнес-процессов
```

## Переменные окружения (`.env`)
| Переменная       | Описание                                              | Пример                               |
|------------------|--------------------------------------------------------|---------------------------------------|
| `DATABASE_URL`   | Строка подключения PostgreSQL                          | `postgresql://user:pass@localhost/db` |
| `JWT_SECRET`     | Секрет для подписания токенов                          | `super-secret`                        |
| `JWT_EXPIRES_IN` | Срок жизни токена                                      | `7d`                                  |
| `PORT`           | Порт Express-сервера                                   | `4000`                                |
| `CORS_ORIGINS`   | Разрешённые Origin (через запятую)                     | `http://localhost:3000`               |
| `SESSION_COOKIE_NAME` | (опционально) имя cookie с JWT                     | `recipe-hub-session`                  |

## Установка и запуск
1. Установить зависимости: `npm install` (при необходимости `pnpm install`).
2. Сгенерировать Prisma Client: `npx prisma generate` (или `npx prisma migrate dev`).
3. Заполнить `.env` по таблице выше.
4. Запуск API в dev-режиме: `npm run dev:server` (Express + Live Reload).
5. Сборка и проверка: `npm run build:server` → создаёт `dist/` и прогоняет `tsc-alias`.
6. (Опционально) запустить Next-заглушки командой `npm run dev` — страницы лишь информируют о готовом API.

## Важные эндпоинты
- **Аутентификация**: `POST /v1/auth/register`, `POST /v1/auth/login`, `POST /v1/auth/logout`.
- **Рецепты**: `GET /v1/recipes` (поиск + фильтры + сортировки `recent|popular|time-asc|time-desc`), `GET /v1/recipes/:id`, `POST /v1/recipes`, `PATCH /v1/recipes/:id`, `DELETE /v1/recipes/:id`.
- **Избранное**: `POST /v1/recipes/:id/favorite`, `DELETE /v1/recipes/:id/favorite`, `GET /v1/profile/favorites`.
- **Профиль**: `GET /v1/profile`, `PATCH /v1/profile`, `GET /v1/profile/recipes`.
- **Справочники**: `GET /v1/directories/categories|tags|ingredients`.
- **Администрирование** (JWT администратора): `GET /v1/admin/users`, `PATCH /v1/admin/users/:id/role`, CRUD по категориям/ингредиентам/тегам, модерация через `GET/POST /v1/admin/verifications`.

Все защищённые маршруты требуют заголовок `Authorization: Bearer <token>` или cookie `recipe-hub-session`. Пользовательские операции проверяют авторство на уровне Express до обращения к хранилищу.

## Фильтрация и сортировки рецептов
Параметры запроса `GET /v1/recipes`:
- `search` — подстрочный поиск по названию.
- `category`, `tag`, `ingredient` — можно передавать в виде `?tag=a&tag=b` или `?tag=a,b`.
- `authorId` — вывод собственных рецептов (включая статусы `PENDING/REJECTED`).
- `sort` — `recent` (по умолчанию), `popular`, `time-asc`, `time-desc`.

## Алгоритмы
Подробные пошаговые сценарии создания рецепта и его верификации описаны в [docs/algorithms.md](docs/algorithms.md). Они соответствуют требованиям из курсового задания и опираются на реальные REST-маршруты.

## Работа с фронтендом
Все визуальные компоненты удалены. В `src/app` лежат только простые страницы, подсказывающие, какие API готовы и что шаблон ждёт реализации интерфейса. Это позволяет начать верстку позже, не ломая бекенд.

