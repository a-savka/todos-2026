# Отчёт о выполнении задания — Pinia Store (tasks-5.md)

## Выполненные доработки

### 1. Модульная структура Pinia store

Создана модульная архитектура store с тремя изолированными модулями:

| Модуль | Файл | Назначение |
|--------|------|------------|
| **todoStore** | `src/stores/todoStore.ts` | Управление задачами (CRUD, фильтрация, поиск, состояния) |
| **uiStore** | `src/stores/uiStore.ts` | Тема (светлая/тёмная), видимость drawer, уведомления |
| **userStore** | `src/stores/userStore.ts` | Mock-аутентификация, пользовательские настройки |
| **helpers** | `src/stores/helpers.ts` | Базовый класс с фабрикой `createLoadingState` |
| **barrel** | `src/stores/index.ts` | Реэкспорт всех типов и модулей |

### 2. TodoStore — расширение функциональности

**Добавлены в состояние:**
- `filter` — текущий фильтр (`all` / `active` / `done`)
- `searchQuery` — строка поиска
- `loading` / `error` — состояния загрузки и ошибок

**Добавлены вычисляемые getters:**
- `activeTodos` — только активные задачи
- `completedTodos` — только выполненные
- `filteredTodos` — отфильтрованные по статусу
- `searchedTodos` — отфильтрованные + поиск по тексту
- `hasTodos` — есть ли задачи
- `todoCounts` — счётчики `{ total, active, done }`

**Добавлены actions:**
- `setFilter(value)` / `setSearchQuery(value)` / `clearSearch()` — управление фильтрацией и поиском
- `getTodoById(id)` — получение одной задачи

Все операции CRUD используют `TodoService` (бизнес-логика не дублируется в store).

### 3. UIStore — управление интерфейсом

- **Тема:** `theme` (`'light'` / `'dark'`) сохраняется в localStorage; синхронизируется с Quasar Dark Mode через `$q.dark.set()` в `MainLayout.vue`
- **Drawer:** `drawerOpen` управляется через `toggleDrawer()` / `setDrawer()`
- **Уведомления:** очередь `notifications` с авто-удалением через 5 секунд

Сохранение темы между сессиями — через `useLocalStorage`.

### 4. UserStore — mock-аутентификация

- **Mock login:** `login(username, password)` — имитация асинхронного запроса (300ms задержка), проверка username = `'admin'`
- **logout()** — сброс пользователя
- **User settings:** `settings` (`language`, `itemsPerPage`, `showCompleted`) — persist в localStorage
- **Getters:** `isAuthenticated`, `username`, `userSettings`

### 5. Интеграция composables со store

`useTodoFilter` и `useTodoSearch` теперь являются тонкими обёртками над todoStore:
- Не управляют собственным состоянием
- Возвращают `ComputedRef`, читающие getters store
- Actions (`setFilter`, `setSearchQuery`, `clearSearch`) делегируются store

### 6. Кастомные getters и actions

Все store следуют принципу: **только actions могут изменять state**, компоненты вызывают actions. Getters предоставляют производные вычисляемые данные. Пример цепочки:

```
store.todos → filteredTodos (computed, по filter)
            → searchedTodos (computed, по filter + searchQuery)
```

### 7. Обработка ошибок

- `createLoadingState()` — фабрика состояния загрузки с типизированной обработкой ошибок через `withLoading(async fn, onError?)`
- В todoStore ошибки валидации/not-found возвращаются через `Result<T>` (без throw)
- В userStore ошибки логина обрабатываются через `withLoading` с колбэком

### 8. Обработка запретов

- ❌ Бизнес-логика вынесена из компонентов в `TodoService` (service layer) — **соблюдено**
- ❌ Нет прямых мутаций state — только через actions — **соблюдено**
- ❌ Нет дублирования состояния — filter/searchQuery живут только в store — **соблюдено**

### 9. Соответствие критериям оценки

| Критерий | Статус |
|----------|--------|
| Все store модули изолированы и переиспользуемы | ✅ |
| Состояние сохраняется при перезагрузке страницы | ✅ (useLocalStorage) |
| Ошибки обрабатываются централизованно | ✅ (createLoadingState + AppError) |
| Нет прямого доступа к state из компонентов (только getters) | ✅ |
| Асинхронные операции инкапсулированы в actions | ✅ |
| DevTools показывают чистую историю изменений | ✅ (Pinia setup stores) |

### 10. Изменённые/созданные файлы

```diff
 Созданы:
+ src/stores/helpers.ts          — базовый класс createLoadingState
+ src/stores/uiStore.ts          — UI store (тема, drawer, уведомления)
+ src/stores/userStore.ts        — User store (аутентификация, настройки)
+ src/stores/index.ts            — Barrel exports

 Изменены:
~ src/stores/todoStore.ts        — filter/search в state, getters, loading
~ src/composables/useTodoFilter.ts — интеграция с todoStore
~ src/composables/useTodoSearch.ts  — интеграция с todoStore
~ src/pages/IndexPage.vue        — getters store вместо локального состояния
~ src/layouts/MainLayout.vue     — uiStore + userStore, theme toggle, login
```

### 11. Верификация

- `npm run typecheck` — ошибок нет
- `npm run build` — сборка успешна (160 modules, 12.45s)
