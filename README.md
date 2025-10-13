# 🐱 Котокод (Kotocode)

Образовательная платформа для обучения программированию детей 5-7 лет вместе с родителями.

## 🎮 Описание

Котокод - это игра где дети учатся писать JavaScript код, управляя котиком который должен добраться до рыбки. Игра построена на прогрессивной системе уровней, каждый из которых обучает новой концепции программирования.

### Особенности:
- 🎯 **2 уровня** (расширяемо)
  - Уровень 1: Базовый синтаксис функций
  - Уровень 2: Условные операторы (if)
- 💻 **Monaco Editor** с автодополнением
- 🎨 **Canvas-based игра** с анимациями
- 🎉 **Confetti** при победе
- 🔄 **Два режима**: Разработка и Игра

## 🚀 Технологии

- **Frontend**: Next.js 15.5.4 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **Editor**: Monaco Editor (VS Code)
- **Database**: PostgreSQL 16 (Prisma ORM)
- **Auth**: NextAuth.js v5 (Google OAuth)
- **Payments**: TBD (альтернатива для России)
- **UI Components**: Radix UI + shadcn/ui

## 📋 Требования

- Node.js 18+
- pnpm 8+
- PostgreSQL 16
- (опционально) Docker для development

## 🏃‍♂️ Быстрый старт

### Локальная разработка

```bash
# Клонировать репозиторий
git clone <repository-url>
cd kotocode

# Установить зависимости
pnpm install

# Настроить окружение
cp .env.example .env

# Запустить локальную БД (если через Prisma Postgres)
npx prisma dev

# Запустить миграции
npx prisma migrate dev

# Запустить dev-сервер
pnpm dev
```

Откройте [http://localhost:3000/game](http://localhost:3000/game)

## 📁 Структура проекта

```
kotocode/
├── app/
│   ├── game/
│   │   └── page.tsx          # Игровая страница
│   ├── api/
│   │   └── auth/[...nextauth] # NextAuth endpoints
│   └── layout.tsx
├── components/
│   └── game/
│       ├── GameCanvas.tsx     # Canvas рендеринг
│       ├── CodeEditor.tsx     # Monaco Editor
│       └── CodePresets.tsx    # Готовые команды
├── lib/
│   ├── levels/
│   │   ├── level1.ts          # Уровень 1 (free)
│   │   ├── level2.ts          # Уровень 2 (free)
│   │   └── index.ts           # Экспорт уровней
│   ├── types/
│   │   └── game.ts            # Игровые типы
│   ├── auth.ts                # NextAuth config
│   ├── prisma.ts              # Prisma Client
│   └── access-control.ts      # Проверка доступа
├── prisma/
│   └── schema.prisma          # Database schema
└── docs/
    └── SETUP_AUTH.md          # Инструкция по настройке

```

## 🎮 Как играть

1. **Режим разработки**: Пишите код в редакторе
2. **Нажмите "Готово! Играть →"**: Переключиться в режим игры
3. **Нажимайте клавиши**: Ваш код выполняется при каждом нажатии
4. **Цель**: Довести котика (🐱) до рыбки (🐟)

## 🔧 Команды

```bash
pnpm dev          # Dev сервер с Turbopack
pnpm build        # Production build
pnpm start        # Production сервер
pnpm lint         # ESLint проверка
pnpm format       # Prettier форматирование
pnpm type-check   # TypeScript проверка
```

## 🗄️ База данных

### Prisma команды:

```bash
npx prisma generate     # Генерация Prisma Client
npx prisma migrate dev  # Создать миграцию
npx prisma migrate deploy # Применить миграции (production)
npx prisma studio       # GUI для БД
```

### Таблицы:
- `User` - пользователи
- `Account` - OAuth accounts
- `Session` - сессии (NextAuth)
- `Subscription` - подписки
- `LevelProgress` - прогресс пользователя
- `CodeSolution` - сохранённые решения

## 🚀 Деплой на свой сервер

См. `docs/SETUP_AUTH.md` для полной инструкции.

### Краткая версия:

```bash
# На сервере
cd ~/apps
git clone <repo> kotocode
cd kotocode

# Настроить .env.production
cp .env.example .env.production
nano .env.production

# Build
pnpm install
pnpm build

# Миграция БД
npx prisma migrate deploy

# PM2 (или Docker)
pm2 start ecosystem.config.js
pm2 save
```

## 🔐 Аутентификация

- **NextAuth.js v5** с Database sessions
- **Google OAuth** (настраивается в Google Cloud Console)
- Будущее: GitHub, Email/Password

## 💰 Монетизация (в разработке)

- **Free tier**: Уровни 1-3
- **Premium tier**: Уровни 4+ (требуют подписку)
- **Payment provider**: TBD (пока не Stripe)

## 📝 Добавление нового уровня

1. Создать файл `lib/levels/level3.ts`
2. Определить структуру Level
3. Добавить в `lib/levels/index.ts`
4. Тесты и валидация
5. Обновить `FREE_LEVEL_IDS` в `lib/access-control.ts` если free

## 🤝 Вклад в проект

Приветствуются PR с:
- Новыми уровнями
- Улучшениями UI/UX
- Исправлениями багов
- Новыми концепциями программирования

## 📄 Лицензия

MIT

## 🐛 Баги и предложения

Создайте Issue в репозитории с описанием проблемы или предложения.

---

Made with ❤️ for kids who love cats and coding
