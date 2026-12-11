# AMBER BLADE — барбершоп с онлайн-записью

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Prisma (SQLite локально / PostgreSQL в продакшене) · Framer Motion.

- **Клиент**: запись в 4 шага (мастер → услуга → дата и время → контакты) без регистрации, занятые слоты блокируются, двойная запись невозможна (проверка в транзакции).
- **Барбер** (`/barber`): записи по дням, смена статуса, редактирование профиля и рабочего телефона, смена пароля.
- **Администратор** (`/admin`): сводка, визуальное расписание всех мастеров, CRUD барберов (логины, пароли, график, услуги), услуг и цен, любых записей (создание, перенос, отмена).

## Тестовые аккаунты (`/login`)

| Роль | Логин | Пароль |
|---|---|---|
| Администратор | `admin` | `admin123` |
| Барбер Артём Волков (Пн–Пт 10–20) | `artem` | `barber123` |
| Барбер Марк Соколов (Вт–Сб 11–21) | `mark` | `barber123` |
| Барбер Даниил Орлов (Ср–Вс 12–21) | `daniil` | `barber123` |

> Перед публикацией смените пароли (админ → «Барберы»; барбер → «Профиль»).

## Локальный запуск

Нужен Node.js 20+.

```bash
npm install          # зависимости + генерация Prisma Client
cp .env.example .env # если .env ещё нет
npm run setup        # создаёт SQLite-базу и заполняет тестовыми данными
npm run dev          # http://localhost:3000
```

`npm run db:reset` — пересоздать базу с тестовыми данными.

## Настройка под себя

- Название, адрес, телефон, часы, соцсети, координаты карты — `src/lib/site.ts`.
- Цвета — `tailwind.config.ts`. Логотип — `src/components/Logo.tsx`, `public/logo.svg`.
- Часовой пояс барбершопа — переменная `SHOP_TZ` (по умолчанию `Europe/Moscow`).

## Бесплатный деплой 24/7: Vercel + Neon (PostgreSQL)

SQLite на Vercel не сохраняет данные, поэтому в продакшене используется бесплатный PostgreSQL.

1. **База.** Зарегистрируйтесь на neon.tech → *Create project* → скопируйте connection string
   (`postgresql://…?sslmode=require`). Вариант: supabase.com → *Project Settings → Database → Connection string (URI)*.
2. **Переключите схему на PostgreSQL** и залейте таблицы и данные:
   ```bash
   npm run db:use-postgres
   DATABASE_URL="postgresql://…" npx prisma db push
   DATABASE_URL="postgresql://…" npm run db:seed
   ```
   После этого локальный запуск тоже пойдёт через эту базу (чтобы вернуть SQLite — поменяйте `provider` обратно на `"sqlite"`).
3. **GitHub.** Создайте репозиторий и запушьте проект (`.env` и `*.db` в `.gitignore`).
4. **Vercel.** vercel.com → *Add New → Project* → импортируйте репозиторий. В *Environment Variables* добавьте:
   - `DATABASE_URL` — строка подключения Neon/Supabase;
   - `AUTH_SECRET` — длинная случайная строка (`openssl rand -base64 32`);
   - `SHOP_TZ` — `Europe/Moscow`.
   Нажмите *Deploy*. Сборка сама выполнит `prisma generate && next build`.
5. Готово: сайт доступен по адресу `https://<проект>.vercel.app`. Свой домен — *Settings → Domains*.
   Ссылку можно превратить в QR-код для визиток.

Для Supabase с пулером (порт 6543) добавьте к строке `?pgbouncer=true&connection_limit=1`.

## Структура

```
prisma/schema.prisma, seed.ts      модели и тестовые данные
src/app/page.tsx                   главная (Hero, мастера, прайс, запись, контакты)
src/app/api/slots, api/appointments публичное API записи
src/app/barber/*                   кабинет барбера
src/app/admin/*                    кабинет администратора
src/actions/*                      server actions (auth, barber, admin)
src/lib/*                          БД, сессии (JWT в httpOnly cookie), слоты, время
src/middleware.ts                  защита /admin и /barber по ролям
```
