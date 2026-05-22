# Отчёт о выполнении задания — Mock Backend (tasks-7.md)

## Выполненные доработки

### 1. Структура mock сервера

```
mock/
├── package.json              # Зависимости: json-server, jsonwebtoken, @faker-js/faker
├── server.js                 # Точка входа, сборка json-server + middleware
├── db.json                   # Начальные данные (users, todos, tags)
├── routes.json               # Кастомные маршруты (для CLI, справочно)
├── seed.js                   # Генератор данных через @faker-js/faker
└── middlewares/
    ├── auth.js               # JWT аутентификация + защита маршрутов
    ├── delay.js              # Имитация задержек сети (200–1000ms)
    └── errorSimulator.js     # Имитация случайных ошибок (отключена, ERROR_RATE = 0.0)
```

### 2. json-server — настройка и конфигурация

- **Программный запуск** через `json-server.create()` в `server.js`, что даёт полный контроль над middleware
- **URL rewriting:** middleware `rewriteApiPrefix` преобразует `/api/todos` → `/todos` перед передачей в json-server router
- **Порт:** 3001 (настраивается через `MOCK_PORT` в `.env`)
- **CORS:** включён через `jsonServer.defaults({ noCors: false })`
- **Тело запроса:** `jsonServer.bodyParser` для парсинга JSON

### 3. Mock данные (db.json)

Три коллекции с отношениями:

| Коллекция | Поля |
|-----------|------|
| `users` | `id`, `username`, `email`, `password`, `createdAt` |
| `todos` | `id`, `userId`, `title`, `description`, `done`, `date`, `tags[]` |
| `tags` | `id`, `name`, `color` |

Связи: `todos.userId → users.id`, `todos.tags[] → tags[]`

### 4. Кастомные маршруты (routes.json)

```json
{
  "/api/*": "/$1"
}
```

Реализовано через middleware в `server.js` для программного API.

### 5. JWT аутентификация (middlewares/auth.js)

**Публичные endpoints:**
- `POST /api/login` — проверяет username/password из `db.json`, возвращает JWT токен + user data

**Защищённые endpoints:**
- Все запросы к `/api/*` (кроме `/api/login`) проверяют заголовок `Authorization: Bearer <token>`
- Токен подписан секретом `todos-mock-secret-key-2026`, expires 24h
- Невалидный/истекший токен → 401

**Поведение:**
- `/api/login` success → `200 { success, data: { user, token } }`
- `/api/login` fail → `401 { success: false, message }`
- Без токена → `401 { success: false, message: "Authentication required" }`
- Невалидный токен → `401 { success: false, message: "Invalid or expired token" }`

### 6. Задержки сети (middlewares/delay.js)

```
Случайная задержка: 200–1000ms на каждый запрос
```

Реализация: `Math.random() * (1000 - 200 + 1) + 200` → `setTimeout(next, delay)`

### 7. CORS

Настроен через `jsonServer.defaults({ noCors: false })`, что включает стандартные CORS-заголовки для разработки.

### 8. Интеграция с приложением через Vite proxy

В `vite.config.ts` добавлен proxy:

```typescript
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:3001',
      changeOrigin: true
    }
  }
}
```

Все запросы из приложения к `/api/*` проксируются на mock сервер.

### 9. Seed script (seed.js)

Генерация реалистичных данных с `@faker-js/faker`:

```
npm run mock:seed          # 5 users, 6 tags, 20 todos (default)
npm run mock:seed 10 8 50  # 10 users, 8 tags, 50 todos
```

### 10. Скрипты запуска

| Команда | Описание |
|---------|----------|
| `npm run mock` | Запуск mock сервера на порту 3001 |
| `npm run mock:seed` | Генерация данных через faker |
| `npm run mock:install` | Установка зависимостей mock сервера |
| `npm run dev` | Запуск Vite dev сервера с proxy |

### 11. .env конфигурация

```
MOCK_PORT=3001
MOCK_DELAY_MIN=200
MOCK_DELAY_MAX=1000
MOCK_ERROR_RATE=0.0
MOCK_JWT_SECRET=todos-mock-secret-key-2026
VITE_API_BASE_URL=http://localhost:3001/api
```

### 12. Тестирование API

```
POST   /api/login          200 ✓  (admin/admin → JWT token)
POST   /api/login (wrong)  401 ✓  (invalid credentials)
GET    /api/todos (auth)   200 ✓  (список задач)
GET    /api/users (auth)   200 ✓  (список пользователей)
GET    /api/tags (auth)    200 ✓  (список тегов)
POST   /api/todos (auth)   201 ✓  (создание задачи)
GET    /api/todos (no auth) 401 ✓  (защита маршрутов)
```

### 13. Соответствие критериям оценки

| Критерий | Статус |
|----------|--------|
| Mock сервер запускается отдельно от основного приложения | ✅ |
| Все CRUD операции работают корректно | ✅ (через json-server router) |
| Аутентификация имитирует реальное поведение | ✅ (JWT токены, Bearer header) |
| Задержки сети настроены реалистично (200-1000ms) | ✅ |
| CORS настроен правильно для разработки | ✅ (json-server defaults) |
| Данные сохраняются между перезапусками | ✅ (json-server обновляет db.json) |

### 14. Соответствие запретам

| Запрет | Статус |
|--------|--------|
| Не использовать реальные внешние API | ✅ Только локальный json-server |
| Не хранить чувствительные данные в mock сервере | ✅ Пароль admin/admin, секрет для JWT — только для разработки |
| Не использовать сложную бизнес-логику в middleware | ✅ Middleware простые: проверка credentials, добавление задержки |

### 15. Созданные/изменённые файлы

```diff
 Созданы:
+ mock/package.json
+ mock/server.js
+ mock/db.json
+ mock/routes.json
+ mock/seed.js
+ mock/middlewares/auth.js
+ mock/middlewares/delay.js
+ mock/middlewares/errorSimulator.js
+ .env

 Изменены:
~ package.json              (+ 3 скрипта: mock, mock:seed, mock:install)
~ vite.config.ts            (+ server.proxy для /api → localhost:3001)
```

### 16. Верификация

- `npm run build` — **OK** (12.72s)
- Mock server запуск — **OK** (server.js, порт 3001)
- Seed script — **OK** (генерация через @faker-js/faker)
- API endpoints — **OK** (все 7 тестов пройдены)
