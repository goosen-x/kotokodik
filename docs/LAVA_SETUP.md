# Lava.top Payment Integration Guide

Это руководство объясняет, как работает интеграция с платёжным шлюзом Lava.top и как искать нужную информацию.

## 📚 Основные ресурсы

### Документация Lava.top
- **Основная документация**: https://developers.lava.top/
- **Swagger API**: https://gate.lava.top/docs
- **YAML спецификация**: https://gate.lava.top/docs/documentation.yaml
- **Поддержка Telegram**: https://t.me/lava_sup_bot

### NPM пакеты
- **SDK для Node.js**: `lava-top-sdk` (установлен в проекте)

## 🔑 Получение API ключей

### 1. API ключ для запросов к Lava.top

1. Откройте https://lava.top
2. Перейдите в **Моя страница** → **Редактировать профиль**
3. Раздел **Интеграция** → **Добавить API-ключ**
4. Скопируйте ключ и сохраните в `.env.production` как `LAVA_API_KEY`

### 2. Webhook Secret

Сгенерируйте случайный ключ:

```bash
openssl rand -base64 32
```

Сохраните как `LAVA_WEBHOOK_SECRET` в `.env.production`.

## 📦 Получение списка продуктов

### Через curl:

```bash
curl -H "X-Api-Key: ВАШ_API_КЛЮЧ" \
  https://gate.lava.top/api/v2/products | python3 -m json.tool
```

### Через SDK (в коде):

```typescript
import { LavaClient } from 'lava-top-sdk';

const client = new LavaClient({
  apiKey: process.env.LAVA_API_KEY!,
  webhookSecretKey: process.env.LAVA_WEBHOOK_SECRET!,
});

// Получить список продуктов
const products = await client.getProducts();
```

## 🔧 Настройка Webhook

### Создание webhook в личном кабинете Lava.top:

1. Откройте **Моя страница** → **Интеграция**
2. Найдите свой API-ключ → **Добавить Webhook**

### Нужно создать ДВА webhook:

#### Webhook 1 - Результат платежа
- **URL**: `https://your-domain.ru/api/webhooks/lava`
- **Тип события**: **Результат платежа**
- **Тип аутентификации**: **API key вашего сервиса**
- **API Key**: Ваш `LAVA_WEBHOOK_SECRET`

#### Webhook 2 - Регулярный платеж (для подписок)
- **URL**: `https://your-domain.ru/api/webhooks/lava`
- **Тип события**: **Регулярный платеж**
- **Тип аутентификации**: **API key вашего сервиса**
- **API Key**: Ваш `LAVA_WEBHOOK_SECRET`

### Важные детали:

- Lava.top отправляет webhook с IP: `158.160.60.174` (добавьте в whitelist Nginx)
- Аутентификация через заголовок: `X-Api-Key`
- Политика повторов: до 20 попыток (1с, 5с, 15с, затем 10×1мин, затем 5×1час)

## 🛠️ Структура проекта

### Файлы интеграции:

```
lib/lava.ts                          # SDK wrapper, конфигурация
app/api/webhooks/lava/route.ts       # Обработчик webhook
app/api/checkout/create-invoice/route.ts  # Создание платежа
```

### Переменные окружения (.env.production на сервере):

```bash
# Lava.top Configuration
LAVA_API_KEY=slMSJ9OkXnwAVq9w2QmtB18YAPM4oNfuNbkbRdBgMcDKyn5nZUUuLFLcPxCE2hdX
LAVA_WEBHOOK_SECRET=Q3jeY3NpwwdLAfAUGA//FLteB05bb9QIlk5Ha4T2cWQ=
LAVA_PRODUCT_ID=fd422dde-f377-4ce6-9cc4-79ee39684a90
```

## 🔍 Как найти информацию в будущем

### 1. Найти Product ID

```bash
# Через API
curl -H "X-Api-Key: YOUR_KEY" \
  https://gate.lava.top/api/v2/products | python3 -m json.tool

# Ответ содержит:
# {
#   "items": [
#     {
#       "id": "PRODUCT_ID",  # ← Это Product ID
#       "title": "Название продукта",
#       "offers": [
#         {
#           "id": "OFFER_ID",  # ← Это Offer ID (используется для создания платежа)
#           ...
#         }
#       ]
#     }
#   ]
# }
```

### 2. Найти информацию о конкретном invoice

```bash
curl -H "X-Api-Key: YOUR_KEY" \
  https://gate.lava.top/api/v2/invoices/INVOICE_ID | python3 -m json.tool
```

### 3. Посмотреть историю webhook

В личном кабинете:
- **Моя страница** → **Интеграция** → **История webhook**
- Можно фильтровать по email, ID invoice, ID продукта
- Видно все попытки отправки и HTTP коды ответа

### 4. Отладка webhook

Проверить, что webhook работает:

```bash
# На сервере проверить логи контейнера
docker logs kotokodik --tail 100 | grep -i "lava\|webhook"

# Проверить endpoint напрямую (должен вернуть 401 без ключа)
curl -I https://your-domain.ru/api/webhooks/lava
```

## 📖 Полезные API endpoints

### Base URL
`https://gate.lava.top`

### Основные endpoints:

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | `/api/v2/products` | Список всех продуктов |
| GET | `/api/v2/invoices` | Список всех invoices |
| GET | `/api/v2/invoices/{id}` | Информация о конкретном invoice |
| POST | `/api/v2/invoices` | Создать invoice (платёж) |

### Параметры авторизации:

- **Header**: `X-Api-Key: YOUR_API_KEY`

## 🚀 Процесс создания платежа

### 1. Пользователь нажимает "Купить"

```typescript
// Frontend вызывает API
POST /api/checkout/create-invoice
```

### 2. Backend создаёт invoice через Lava SDK

```typescript
// lib/lava.ts
export async function createPaymentInvoice(params) {
  const invoice = await lavaClient.createOneTimePayment(
    params.userEmail,
    PRODUCT_CONFIG.productId,
    'RUB'
  );

  return {
    id: invoice.id,
    url: invoice.paymentUrl,  // ← URL для редиректа пользователя
    ...
  };
}
```

### 3. Пользователь оплачивает на Lava.top

Редирект на `invoice.paymentUrl`

### 4. Lava.top отправляет webhook

```json
{
  "event": "payment.success",
  "invoice_id": "...",
  "amount": 400,
  "currency": "RUB",
  "status": "success"
}
```

### 5. Наш webhook handler обрабатывает:

```typescript
// app/api/webhooks/lava/route.ts
POST /api/webhooks/lava

// Проверяет X-Api-Key
// Находит invoice в БД
// Активирует подписку пользователя
// Возвращает 200 OK
```

## 🔒 Безопасность

### Whitelist IP в Nginx:

Добавьте в конфигурацию Nginx для webhook endpoint:

```nginx
location /api/webhooks/lava {
    # Allow only Lava.top webhook IP
    allow 158.160.60.174;
    deny all;

    proxy_pass http://localhost:3003;
    # ... остальная конфигурация
}
```

### Проверка API ключа:

```typescript
// app/api/webhooks/lava/route.ts
export function verifyWebhookApiKey(apiKey: string): boolean {
  return apiKey === LAVA_WEBHOOK_SECRET;
}
```

## 📝 Типичные проблемы

### 1. Webhook не доставляются

**Решение**:
- Проверьте историю webhook в ЛК Lava.top
- Проверьте логи: `docker logs kotokodik | grep webhook`
- Убедитесь, что IP `158.160.60.174` не заблокирован

### 2. Invoice не найден в БД

**Причина**: Invoice создаётся в БД ДО оплаты, webhook приходит ПОСЛЕ.

**Решение**: Убедитесь, что `lavaInvoiceId` сохраняется корректно при создании invoice.

### 3. "Lava.top credentials not configured"

**Решение**: Проверьте переменные окружения:

```bash
docker exec kotokodik env | grep LAVA
```

Должны быть:
- `LAVA_API_KEY`
- `LAVA_WEBHOOK_SECRET`
- `LAVA_PRODUCT_ID`

## 📚 Дополнительные ресурсы

- [Официальная документация](https://developers.lava.top/)
- [Swagger API](https://gate.lava.top/docs)
- [SDK на npm](https://www.npmjs.com/package/lava-top-sdk)
- [Поддержка](https://t.me/lava_sup_bot)

---

**Последнее обновление**: 2025-10-13
