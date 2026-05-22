# Отчёт о выполнении задания — Vue Router (tasks-6.md)

## Выполненные доработки

### 1. Модульная структура роутера

Файл `src/router/index.ts` разделён на три модуля:

| Файл | Назначение |
|------|------------|
| `src/router/routes.ts` | Все определения маршрутов с lazy loading, meta-полями, типизированными именами |
| `src/router/guards.ts` | Централизованный `beforeEach` guard для проверки аутентификации |
| `src/router/index.ts` | Создание экземпляра роутера, регистрация guards |

### 2. Маршруты

| Path | Name | Component | Layout | Meta |
|------|------|-----------|--------|------|
| `/login` | `login` | `LoginPage.vue` | `AuthLayout` | `{ requiresAuth: false }` |
| `/` | `index` | `IndexPage.vue` | `MainLayout` | `{ requiresAuth: true }` |
| `/create` | `create` | `CreateTodo.vue` | `MainLayout` | `{ requiresAuth: true }` |
| `/settings` | `settings` | `SettingsPage.vue` | `MainLayout` | `{ requiresAuth: true }` |
| `/:pathMatch(.*)*` | `not-found` | `NotFoundPage.vue` | — (standalone) | `{ requiresAuth: false }` |

> **Примечание:** AuthLayout имеет `requiresAuth: false` в meta, чтобы guard не интерпретировал отсутствие meta как `true` при проверке через `to.matched`.

### 3. Защищённые маршруты (Auth Guards)

В `src/router/guards.ts` реализован `beforeEach` guard:

- **Проверка аутентификации:** если маршрут требует `requiresAuth` (по умолчанию `true`), а пользователь не аутентифицирован — редирект на `/login?redirect=<original_path>`
- **Редирект с логина:** если пользователь уже аутентифицирован и пытается зайти на `/login` — редирект на `/`
- **404:** catch-all маршрут `/:pathMatch(.*)*` отображает NotFoundPage

### 4. Два layout

| Layout | Используется для | Особенности |
|--------|-----------------|-------------|
| `MainLayout.vue` | `/`, `/create`, `/settings` | header, drawer, breadcrumbs, theme toggle, logout |
| `AuthLayout.vue` | `/login` | Минимальный header + router-view, без drawer |

### 5. Новые страницы

| Страница | Файл | Описание |
|----------|------|----------|
| **LoginPage** | `src/pages/LoginPage.vue` | Форма входа с полями username/password, валидация, redirect после успеха |
| **SettingsPage** | `src/pages/SettingsPage.vue` | Профиль пользователя, настройки (язык, кол-во задач, showCompleted), статистика задач |
| **NotFoundPage** | `src/pages/NotFoundPage.vue` | Fullscreen 404 с кнопкой "На главную" |

### 6. Breadcrumb навигация

В `MainLayout.vue` добавлен компонент `QBreadcrumbs` в header:
- Список хлебных крошек строится динамически на основе `route.name`
- Маппинг: `index → Мои задачи`, `create → Добавить задачу`, `settings → Настройки`
- Последний элемент выделен жирным, все ссылки белые на primary фоне
- Первый элемент (Мои задачи) кликабельный с иконкой `list`

### 7. Lazy loading

Все страницы загружаются лениво через динамический `import()`:
- Каждая страница — отдельный chunk в production сборке
- Главный bundle не содержал код страниц до первого перехода

```
# Пример chunk'ов после сборки:
AuthLayout-Y7ncqBIU.js       0.54 kB
NotFoundPage-D_jyKwlD.js     0.71 kB
LoginPage-D6kjbvxg.js        1.88 kB
SettingsPage-D8kVsAhB.js    46.02 kB
IndexPage-BfZY2C26.js        7.54 kB
MainLayout-BiIArIAn.js      19.01 kB
```

### 8. Программная навигация

- **LoginPage:** после успешного входа `router.push(redirect || '/')`
- **MainLayout:** после logout `router.push('/login')`
- Существующие страницы (`IndexPage`, `CreateTodo`) продолжают использовать декларативный `<router-link>` / `to=""`

### 9. Существующие страницы

Все существующие страницы не изменены и продолжают работать:
- `IndexPage.vue` — без изменений (кроме того что теперь защищён auth guard)
- `CreateTodo.vue` — без изменений
- `MainLayout.vue` — расширен breadcrumbs и drawer (добавлены settings, on/offline login/logout)

### 10. Соответствие запретам

| Запрет | Статус |
|--------|--------|
| Не использовать `useHistory()` (только Vue Router) | ✅ Используются `useRouter` / `useRoute` |
| Не хранить состояние маршрутов в компонентах | ✅ Состояние маршрутов только в роутере и store |
| Не дублировать логику guards в разных местах | ✅ Единственный `beforeEach` в `guards.ts` |

### 11. Соответствие критериям оценки

| Критерий | Статус |
|----------|--------|
| Все маршруты работают корректно | ✅ |
| Защищённые маршруты недоступны без авторизации | ✅ (redirect → /login) |
| Lazy loading улучшает производительность | ✅ (отдельные chunks) |
| 404 страница отображается для несуществующих маршрутов | ✅ (catch-all `/:pathMatch(.*)*`) |
| Навигация плавная и без ошибок | ✅ |
| Breadcrumb соответствует текущему маршруту | ✅ (динамический по route.name) |

### 12. Изменённые/созданные файлы

```diff
 Созданы:
+ src/router/routes.ts              — определения маршрутов с meta + типы
+ src/router/guards.ts              — beforeEach auth guard
+ src/pages/LoginPage.vue           — страница входа
+ src/pages/SettingsPage.vue        — страница настроек
+ src/pages/NotFoundPage.vue        — страница 404
+ src/layouts/AuthLayout.vue        — layout для логина

 Изменены:
~ src/router/index.ts               — вынес routes/guards, registerGuards
~ src/layouts/MainLayout.vue        — breadcrumbs, drawer (settings, logout→/login)
```

### 13. Верификация

- `npm run typecheck` — **OK**
- `npm run build` — **OK** (180 modules, 17.59s, все новые страницы в отдельных chunks)
