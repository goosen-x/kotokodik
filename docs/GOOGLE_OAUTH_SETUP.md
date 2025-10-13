# 🔐 Настройка Google OAuth для Котокод

Пошаговая инструкция по настройке Google OAuth авторизации для проекта Kotocode.

## Шаг 1: Создание проекта в Google Cloud Console

1. **Перейдите в Google Cloud Console**
   - Откройте: https://console.cloud.google.com/
   - Войдите под своим Google аккаунтом

2. **Создайте новый проект** (или выберите существующий)
   - Нажмите на выпадающий список проектов вверху страницы (рядом с "Google Cloud")
   - Нажмите **"NEW PROJECT"** (Создать проект)
   - Введите название: `Kotocode` или `Котокод`
   - Нажмите **"CREATE"** (Создать)
   - Дождитесь создания проекта (несколько секунд)

3. **Переключитесь на новый проект**
   - Нажмите на выпадающий список проектов
   - Выберите только что созданный проект

## Шаг 2: Настройка OAuth Consent Screen (Экран согласия)

1. **Перейдите в раздел OAuth consent screen**
   - В левом меню: **APIs & Services** → **OAuth consent screen**
   - Или прямая ссылка: https://console.cloud.google.com/apis/credentials/consent

2. **Выберите тип пользователей**
   - **External** (Внешние) - для публичного приложения
   - Нажмите **"CREATE"** (Создать)

3. **Заполните форму (Шаг 1: OAuth consent screen)**
   - **App name**: `Котокод` или `Kotocode`
   - **User support email**: ваш email
   - **App logo**: (опционально) можно загрузить логотип котика
   - **Application home page**: `https://ваш-домен.com` (или `http://localhost:3000` для разработки)
   - **Authorized domains**:
     - Для локальной разработки: оставьте пустым
     - Для production: добавьте ваш домен (например, `kotocode.ru`)
   - **Developer contact information**: ваш email
   - Нажмите **"SAVE AND CONTINUE"** (Сохранить и продолжить)

4. **Шаг 2: Scopes (Области доступа)**
   - Нажмите **"ADD OR REMOVE SCOPES"** (Добавить или удалить области)
   - Выберите следующие scopes:
     - `userinfo.email` - Email адрес пользователя
     - `userinfo.profile` - Базовая информация профиля
   - Нажмите **"UPDATE"** (Обновить)
   - Нажмите **"SAVE AND CONTINUE"** (Сохранить и продолжить)

5. **Шаг 3: Test users (Тестовые пользователи)**
   - Для External приложений в режиме Testing нужно добавить тестовых пользователей
   - Нажмите **"ADD USERS"** (Добавить пользователей)
   - Введите ваш email и emails всех, кто будет тестировать приложение
   - Нажмите **"ADD"** (Добавить)
   - Нажмите **"SAVE AND CONTINUE"** (Сохранить и продолжить)

6. **Шаг 4: Summary (Итоги)**
   - Проверьте всё и нажмите **"BACK TO DASHBOARD"** (Вернуться к панели)

## Шаг 3: Создание OAuth 2.0 Client ID

1. **Перейдите в раздел Credentials**
   - В левом меню: **APIs & Services** → **Credentials**
   - Или прямая ссылка: https://console.cloud.google.com/apis/credentials

2. **Создайте OAuth Client ID**
   - Нажмите **"+ CREATE CREDENTIALS"** (Создать учётные данные)
   - Выберите **"OAuth client ID"**

3. **Выберите тип приложения**
   - **Application type**: выберите **"Web application"** (Веб-приложение)

4. **Заполните настройки**
   - **Name**: `Kotocode Web Client` (или любое название)

   - **Authorized JavaScript origins** (Разрешённые источники JavaScript):
     - Для локальной разработки добавьте:
       ```
       http://localhost:3000
       ```
     - Для production добавьте:
       ```
       https://ваш-домен.com
       ```

   - **Authorized redirect URIs** (Разрешённые URI перенаправления):
     - Для локальной разработки добавьте:
       ```
       http://localhost:3000/api/auth/callback/google
       ```
     - Для production добавьте:
       ```
       https://ваш-домен.com/api/auth/callback/google
       ```

   - Нажмите **"CREATE"** (Создать)

5. **Скопируйте учётные данные**
   - После создания появится модальное окно с:
     - **Client ID** (начинается с цифр и заканчивается на `.apps.googleusercontent.com`)
     - **Client Secret** (случайная строка)
   - **ВАЖНО**: Скопируйте оба значения сейчас!
   - Можете скачать JSON файл для сохранения

## Шаг 4: Добавление credentials в проект

1. **Откройте файл `.env` в корне проекта**

2. **Добавьте (или раскомментируйте) строки**:
   ```env
   GOOGLE_CLIENT_ID="ваш-client-id.apps.googleusercontent.com"
   GOOGLE_CLIENT_SECRET="ваш-client-secret"
   ```

3. **Пример**:
   ```env
   GOOGLE_CLIENT_ID="123456789-abc123def456.apps.googleusercontent.com"
   GOOGLE_CLIENT_SECRET="GOCSPX-1234567890abcdefghijk"
   ```

## Шаг 5: Активация Google Provider в коде

1. **Откройте файл `/lib/auth.ts`**

2. **Найдите закомментированный Google provider**:
   ```typescript
   // import Google from 'next-auth/providers/google';
   ```

3. **Раскомментируйте импорт**:
   ```typescript
   import Google from 'next-auth/providers/google';
   ```

4. **Найдите массив `providers`** и раскомментируйте Google:
   ```typescript
   providers: [
     Google({
       clientId: process.env.GOOGLE_CLIENT_ID!,
       clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
     }),
   ],
   ```

## Шаг 6: Проверка работы

1. **Запустите dev сервер**:
   ```bash
   pnpm dev
   ```

2. **Откройте в браузере**:
   ```
   http://localhost:3000/api/auth/signin
   ```

3. **Вы должны увидеть**:
   - Страницу входа NextAuth.js
   - Кнопку "Sign in with Google" (Войти через Google)

4. **Нажмите на кнопку Google**:
   - Вас перенаправит на страницу входа Google
   - Выберите аккаунт
   - Подтвердите доступ к email и профилю
   - Вас вернёт обратно в приложение

5. **Проверьте в базе данных**:
   - Должны создаться записи в таблицах:
     - `User` - данные пользователя
     - `Account` - привязка Google OAuth аккаунта
     - `Session` - сессия пользователя

## Шаг 7: Production настройка

Когда будете деплоить на production сервер:

1. **Вернитесь в Google Cloud Console → Credentials**

2. **Откройте ваш OAuth Client ID**

3. **Добавьте production URL'ы**:
   - **Authorized JavaScript origins**:
     ```
     https://ваш-домен.com
     ```
   - **Authorized redirect URIs**:
     ```
     https://ваш-домен.com/api/auth/callback/google
     ```

4. **Обновите `.env.production` на сервере**:
   ```env
   NEXT_PUBLIC_URL=https://ваш-домен.com
   GOOGLE_CLIENT_ID="тот-же-client-id"
   GOOGLE_CLIENT_SECRET="тот-же-client-secret"
   AUTH_SECRET="новый-секретный-ключ-для-production"
   ```

5. **Переведите приложение в Production режим** (опционально):
   - В Google Cloud Console → OAuth consent screen
   - Нажмите **"PUBLISH APP"** (Опубликовать приложение)
   - Это позволит любому пользователю с Google аккаунтом войти (не только тестовым)

## Важные замечания

### Безопасность
- **НИКОГДА** не коммитьте `.env` файл в git
- **НИКОГДА** не публикуйте `GOOGLE_CLIENT_SECRET` в публичных репозиториях
- Используйте разные `AUTH_SECRET` для development и production

### Тестирование (Testing mode)
- В режиме Testing могут входить только добавленные тестовые пользователи
- Для публичного доступа нужно нажать "PUBLISH APP"
- Google может потребовать верификацию приложения для публикации

### Ограничения
- Максимум 100 тестовых пользователей в режиме Testing
- OAuth consent screen может находиться на проверке несколько дней (для публикации)

### Дополнительные провайдеры
NextAuth.js поддерживает множество других провайдеров:
- GitHub OAuth
- Facebook
- Apple
- Email/Password (с отправкой кода)
- И многие другие...

## Troubleshooting

### Ошибка: "redirect_uri_mismatch"
- Проверьте что redirect URI точно совпадает с указанным в Google Console
- Формат должен быть: `http://localhost:3000/api/auth/callback/google`
- Убедитесь что нет лишних слешей в конце

### Ошибка: "Access blocked: This app's request is invalid"
- Убедитесь что заполнен OAuth consent screen
- Проверьте что ваш email добавлен в тестовые пользователи

### Ошибка: "Invalid client"
- Проверьте что `GOOGLE_CLIENT_ID` и `GOOGLE_CLIENT_SECRET` правильно скопированы
- Проверьте что нет лишних пробелов или кавычек

### Пользователь входит, но не создаётся в БД
- Проверьте что запущен SSH tunnel (для локальной разработки)
- Проверьте что миграции применены: `npx prisma migrate dev`
- Проверьте логи Next.js в терминале

---

**Готово!** После выполнения этих шагов Google OAuth будет работать и пользователи смогут входить через свой Google аккаунт. 🎉
