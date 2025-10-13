# Инструкция по деплою Kotokodik

## Предварительные требования

- Домен: **kotokodik.ru** направлен на сервер 91.197.99.37
- Docker установлен на сервере
- Nginx установлен на сервере
- Доступ к серверу по SSH

## Шаги деплоя

### 1. Настройка GitHub Actions

GitHub Actions уже настроен в `.github/workflows/docker-build.yml`. При каждом пуше в main будет собираться Docker образ и публиковаться в GitHub Container Registry.

**Проверить сборку**: https://github.com/goosen-x/kotokodik/actions

### 2. Подготовка сервера

Подключитесь к серверу:
```bash
ssh admin@91.197.99.37
```

Создайте структуру директорий:
```bash
mkdir -p ~/apps/kotokodik/{logs,backups}
```

Создайте `.env.production` файл:
```bash
nano ~/apps/kotokodik/.env.production
```

Добавьте следующие переменные (замените на ваши значения):
```env
# App
NODE_ENV=production
NEXT_PUBLIC_URL=https://kotokodik.ru
PORT=3003

# Database
DATABASE_URL="postgresql://admin:iyHFd755@localhost:5432/kotocode"

# NextAuth.js
AUTH_SECRET="YlrjvJJXWkpKMi/P0TkAvyzoRh91AsQiU2kEG6pJnoU="

# Google OAuth
GOOGLE_CLIENT_ID="ВАШ_CLIENT_ID"
GOOGLE_CLIENT_SECRET="ВАШ_CLIENT_SECRET"

# Lava.top Payment Gateway
LAVA_API_KEY=""
LAVA_SHOP_ID=""
LAVA_WEBHOOK_SECRET=""
LAVA_MONTHLY_PRODUCT_ID=""
LAVA_YEARLY_PRODUCT_ID=""
```

### 3. Настройка Nginx

Скопируйте конфигурацию Nginx:
```bash
sudo cp ~/apps/kotokodik/nginx.conf /etc/nginx/sites-available/kotokodik.conf
sudo ln -s /etc/nginx/sites-available/kotokodik.conf /etc/nginx/sites-enabled/
```

Или создайте вручную:
```bash
sudo nano /etc/nginx/sites-available/kotokodik.conf
```

Вставьте содержимое из `deploy/nginx.conf` этого репозитория.

Проверьте конфигурацию:
```bash
sudo nginx -t
```

Перезагрузите Nginx:
```bash
sudo systemctl reload nginx
```

### 4. Настройка SSL (Let's Encrypt)

```bash
sudo certbot --nginx -d kotokodik.ru -d www.kotokodik.ru
```

### 5. Деплой приложения

Скопируйте deployment скрипт на сервер:
```bash
# Локально в репозитории
scp deploy/deploy-kotokodik.sh admin@91.197.99.37:~/deploy-scripts/
```

Сделайте скрипт исполняемым:
```bash
ssh admin@91.197.99.37
chmod +x ~/deploy-scripts/deploy-kotokodik.sh
```

Запустите деплой:
```bash
~/deploy-scripts/deploy-kotokodik.sh
```

### 6. Запуск миграций базы данных

После первого деплоя нужно запустить миграции:
```bash
docker exec -it kotokodik npx prisma migrate deploy
```

### 7. Проверка

Проверьте что контейнер запущен:
```bash
docker ps | grep kotokodik
```

Проверьте логи:
```bash
docker logs kotokodik --tail 50 -f
```

Откройте в браузере: https://kotokodik.ru

## Обновление приложения

Для обновления приложения:

1. Запушьте изменения в GitHub (main ветка)
2. Дождитесь сборки образа в GitHub Actions
3. На сервере выполните:
```bash
~/deploy-scripts/deploy-kotokodik.sh
```

## Полезные команды

### Просмотр логов
```bash
docker logs kotokodik --tail 100 -f
```

### Рестарт контейнера
```bash
docker restart kotokodik
```

### Остановка контейнера
```bash
docker stop kotokodik
```

### Удаление контейнера
```bash
docker stop kotokodik
docker rm kotokodik
```

### Подключение к базе данных
```bash
docker exec -it pg_gooselabs psql -U admin -d kotocode
```

### Резервное копирование базы данных
```bash
docker exec pg_gooselabs pg_dump -U admin kotocode > ~/apps/kotokodik/backups/kotocode_$(date +%Y%m%d_%H%M%S).sql
```

## Структура на сервере

```
~/apps/kotokodik/
├── .env.production      # Переменные окружения
├── logs/                # Логи приложения
└── backups/             # Резервные копии БД
```

## Troubleshooting

### Контейнер не запускается
```bash
docker logs kotokodik
docker inspect kotokodik
```

### Проблемы с базой данных
```bash
# Проверить подключение к БД
docker exec kotokodik npx prisma db pull

# Проверить статус миграций
docker exec kotokodik npx prisma migrate status
```

### Nginx ошибки
```bash
sudo nginx -t
sudo tail -f /var/log/nginx/error.log
```

### SSL не работает
```bash
sudo certbot certificates
sudo certbot renew --dry-run
```
