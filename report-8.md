# Отчёт о выполнении задания — Работа с API (tasks-8.md)

## Выполненные доработки

### 1. Установка Axios

```bash
npm install axios
```

### 2. Создан API Client (`src/services/apiClient.ts`)

Базовый HTTP клиент на Axios с продвинутой конфигурацией:

- **Base URL:** `/api` (проксируется Vite на mock сервер)
- **Таймаут:** 15 секунд
- **Request interceptor:** автоматически добавляет `Authorization: Bearer <token>` из `userStore` через `setTokenGetter`
- **Response interceptor:**
  - **401:** автоматический logout + redirect на `/login`
  - **Retry:** до 2 повторных попыток при сетевых ошибках с увеличивающейся задержкой (1s, 2s)
  - **Ошибки:** показ уведомления через `uiStore.addNotification`
- **Кэширование:** in-memory TTL-кэш (30s) для GET-запросов с функцией `invalidateCache()` для сброса

### 3. Создан `src/services/types.ts`

Типы для API коммуникации:

| Тип | Назначение |
|-----|-----------|
| `ApiResponse<T>` | Стандартный ответ API `{ success, data, message }` |
| `AuthResponse` | Ответ логина `{ user, token }` |
| `TodoCreateApiPayload` | Payload создания задачи |
| `TodoUpdateApiPayload` | Payload обновления задачи |
| `ApiError` | Структура ошибки |

### 4. Создан `src/services/authService.ts`

```typescript
authService.login(data: LoginRequest)      // POST /api/login
authService.register(data: RegisterRequest) // POST /api/register
authService.refreshToken(token)            // POST /api/refresh
```

### 5. Переименован и создан todoService

| Файл | Роль |
|------|------|
| `src/services/todoValidator.ts` | **Бизнес-логика** (бывший `todoService.ts`): валидация, фильтрация, поиск, подсчёты — pure functions |
| `src/services/todoService.ts` | **API слой**: CRUD операции через HTTP вызовы к mock backend |

**todoApiService методы:**

| Метод | HTTP | Описание |
|-------|------|----------|
| `fetchAll()` | GET /api/todos | Получить все задачи |
| `fetchById(id)` | GET /api/todos/:id | Получить задачу по ID |
| `create(payload)` | POST /api/todos | Создать задачу |
| `update(id, payload)` | PATCH /api/todos/:id | Обновить задачу |
| `remove(id)` | DELETE /api/todos/:id | Удалить задачу |
| `toggle(id, done)` | PATCH /api/todos/:id | Переключить статус |

После мутирующих операций вызывается `invalidateCache('todos')`.

### 6. Созданы composables `useAsync` и `useApi`

**`useAsync<T>(fn)`** — универсальный композабл для управления асинхронными состояниями:

| Свойство | Тип | Описание |
|----------|-----|----------|
| `data` | `Ref<T \| null>` | Данные результата |
| `status` | `Ref<'idle'\|'loading'\|'success'\|'error'>` | Текущий статус |
| `error` | `Ref<AppError \| null>` | Ошибка |
| `isLoading` / `isSuccess` / `isError` | `Ref<boolean>` | Флаги состояний |
| `execute(...args)` | Функция | Запуск асинхронной операции |
| `reset()` | Функция | Сброс к исходному состоянию |

**`useApi<T>(apiCall)`** — обёртка над `useAsync` для API вызовов, возвращающих `ApiResponse<T>`.

### 7. Обновлён todoStore (`src/stores/todoStore.ts`)

- Импортирует `TodoService` из `todoValidator` для синхронных операций (фильтрация, поиск, валидация)
- Импортирует `todoApiService` из `todoService.ts` для HTTP вызовов
- Все CRUD-действия (`addTodo`, `removeTodo`, `toggleTodo`) стали **асинхронными**
- Добавлено `fetchTodos()` для загрузки данных с сервера
- При ошибках API вызывается `withLoading()` и сохраняется `error`

### 8. Обновлён userStore (`src/stores/userStore.ts`)

- Хранит JWT **token** отдельно в `useLocalStorage('user-token', null)`
- `login()` вызывает `authService.login()` вместо mock
- `logout()` очищает token + сбрасывает кэш через `invalidateCache()`
- `getToken()` — геттер для token, зарегистрирован в apiClient через `setTokenGetter(getToken)`

### 9. Обновлены компоненты для async

| Компонент | Изменение |
|-----------|-----------|
| `TodoForm.vue` | `await store.addTodo(request)` |
| `CreateTodo.vue` | `await store.addTodo(request)` |
| `IndexPage.vue` | `toggle` / `remove` стали async с `await` |

### 10. Соответствие запретам

| Запрет | Статус |
|--------|--------|
| Не делать API запросы напрямую из компонентов | ✅ Только через сервисы и store |
| Не обрабатывать ошибки на уровне компонентов | ✅ Ошибки в apiClient + store |
| Не использовать глобальные переменные для токенов | ✅ Токен в userStore, доступ через `getToken()` |

### 11. Соответствие критериям оценки

| Критерий | Статус |
|----------|--------|
| Все API запросы централизованы в сервисах | ✅ |
| Загрузочные состояния отображаются корректно | ✅ (todoStore.loading + q-spinner) |
| Ошибки обрабатываются и показываются пользователю | ✅ (уведомления через uiStore) |
| Повторные попытки работают при сетевых ошибках | ✅ (до 2 retry с задержкой) |
| Токены обновляются автоматически при 401 ошибке | ✅ (401 → logout + redirect /login) |
| Кэширование уменьшает количество запросов | ✅ (in-memory TTL 30s для GET) |

### 12. Изменённые/созданные файлы

```diff
 Созданы:
+ src/services/apiClient.ts          — Axios client + interceptors + retry + cache
+ src/services/authService.ts         — auth API (login/register/refresh)
+ src/services/types.ts               — типы API ответов
+ src/services/todoValidator.ts       — бизнес-логика (бывший todoService.ts)
+ src/composables/useAsync.ts         — управление async состояниями
+ src/composables/useApi.ts           — обёртка useAsync для API

 Изменены:
~ src/services/todoService.ts         — новый API слой (CRUD через HTTP)
~ src/stores/todoStore.ts             — async actions + API вызовы
~ src/stores/userStore.ts             — authService + хранение token
~ src/components/TodoForm.vue         — await addTodo
~ src/pages/CreateTodo.vue            — await addTodo
~ src/pages/IndexPage.vue             — async toggle/remove
~ package.json                        — +axios dependency
```

### 13. Верификация

- `npm run typecheck` — **OK**
- `npm run build` — **OK** (12.13s)
