# Инструкции по деплою

## Первоначальная настройка сервера

1. **Подключитесь к серверу**:
```bash
ssh root@your-server-ip
```

2. **Запустите скрипт настройки**:
```bash
chmod +x setup-vds.sh
./setup-vds.sh
```

3. **Настройте домен в nginx.conf**:
- Замените `yourdomain.com` на ваш реальный домен
- Обновите пути к SSL сертификатам после их получения

4. **Получите SSL сертификат**:
```bash
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

5. **Создайте файл с переменными окружения**:
```bash
nano /var/www/mvp-template/.env.production
```

Добавьте:
```
NEXT_PUBLIC_BASE_URL=https://yourdomain.com
NEXT_PUBLIC_GOOGLE_VERIFICATION=your-code
NEXT_PUBLIC_YANDEX_VERIFICATION=your-code
```

## Настройка GitHub Actions

В настройках репозитория добавьте следующие secrets:

- `SERVER_HOST` - IP адрес вашего сервера
- `SERVER_USER` - пользователь SSH (обычно root)
- `SERVER_SSH_KEY` - приватный SSH ключ для доступа к серверу
- `NEXT_PUBLIC_BASE_URL` - URL вашего сайта (https://yourdomain.com)

### Как сгенерировать SSH ключ:

```bash
# На локальной машине
ssh-keygen -t ed25519 -f ~/.ssh/deploy_key -N ""

# Скопируйте публичный ключ на сервер
ssh-copy-id -i ~/.ssh/deploy_key.pub root@your-server-ip

# Содержимое приватного ключа добавьте в GitHub Secrets
cat ~/.ssh/deploy_key
```

## Ручной деплой

Если нужно задеплоить вручную:

```bash
# На локальной машине
chmod +x deploy/deploy.sh
./deploy/deploy.sh
```

Не забудьте обновить переменные в скрипте:
- `SERVER_USER`
- `SERVER_HOST`
- `SERVER_PATH`

## Мониторинг

Проверить статус приложения:
```bash
systemctl status mvp-template
```

Посмотреть логи:
```bash
journalctl -u mvp-template -f
```

Логи nginx:
```bash
tail -f /var/log/nginx/mvp-template.access.log
tail -f /var/log/nginx/mvp-template.error.log
```

## Обновление приложения

Приложение обновляется автоматически при push в main ветку.
Для ручного перезапуска:

```bash
systemctl restart mvp-template
```

## Бэкапы

Бэкапы создаются автоматически при каждом деплое.
Расположение: `/var/www/mvp-template/backup-*.tar.gz`

Восстановление из бэкапа:
```bash
cd /var/www/mvp-template
tar -xzf backup-20240115-120000.tar.gz
systemctl restart mvp-template
```