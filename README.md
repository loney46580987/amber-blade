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

Нужен Node.js 20+ и база PostgreSQL (бесплатно — neon.tech).

```bash
npm install
cp .env.example .env   # впишите DATABASE_URL и DIRECT_URL из Neon
npx prisma db push     # создать таблицы
npm run db:seed        # тестовые данные (ОЧИЩАЕТ базу!)
npm run dev            # http://localhost:3000
```

## Настройка под себя

- Название, адрес, телефон, часы, соцсети, координаты карты — `src/lib/site.ts`.
- Цвета — `tailwind.config.ts`. Логотип — `src/components/Logo.tsx`, `public/logo.svg`.
- Часовой пояс барбершопа — переменная `SHOP_TZ` (по умолчанию `Europe/Moscow`).

## Бесплатный деплой 24/7: Vercel + Neon

1. **Neon** (neon.tech) → создайте проект → *Connect*. Скопируйте две строки:
   с `-pooler` в адресе (для `DATABASE_URL`) и без него (для `DIRECT_URL`).
   Хвост `&channel_binding=require` уберите, оставьте `?sslmode=require`.
2. **Vercel** (vercel.com) → *Add New → Project* → импортируйте репозиторий.
   В *Environment Variables* добавьте `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`
   (длинная случайная строка) и `SHOP_TZ=Europe/Moscow` → *Deploy*.
3. При сборке Vercel сам создаст таблицы (`prisma db push`) и, если база пустая,
   заполнит её тестовыми данными. Повторные сборки данные не трогают.
4. Сайт: `https://<проект>.vercel.app`. Свой домен — *Settings → Domains*.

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
