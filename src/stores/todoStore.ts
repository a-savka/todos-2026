import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { TodoItem, TodoCreateRequest, TodoFilter } from '../types/todo'
import type { AppError } from '../types/errors'
import { useLocalStorage } from '../composables/useLocalStorage'
import { TodoService } from '../services/todoValidator'
import { todoApiService } from '../services/todoService'
import { createLoadingState } from './helpers'

export const useTodoStore = defineStore('todo', () => {
  const todos = useLocalStorage<TodoItem[]>('todos', [])
  const filter = ref<TodoFilter>('all')
  const searchQuery = ref('')
  const { loading, error, withLoading, clearError } = createLoadingState()

  const activeTodos = computed(() => TodoService.filterTodos(todos.value, 'active'))
  const completedTodos = computed(() => TodoService.filterTodos(todos.value, 'done'))
  const filteredTodos = computed(() => TodoService.filterTodos(todos.value, filter.value))
  const searchedTodos = computed(() => TodoService.searchTodos(filteredTodos.value, searchQuery.value))
  const hasTodos = computed(() => todos.value.length > 0)
  const todoCounts = computed(() => TodoService.getCounts(todos.value))

  const fetchTodos = async (): Promise<void> => {
    const result = await withLoading(async () => {
      const apiTodos = await todoApiService.fetchAll()
      const mapped: TodoItem[] = apiTodos.map(t => ({
        id: t.id,
        date: new Date(t.date),
        title: t.title,
        description: t.description,
        done: t.done
      }))
      todos.value = mapped
    })
  }

  const addTodo = async (request: TodoCreateRequest): Promise<boolean> => {
    const validation = TodoService.validateCreateRequest(request)
    if (!validation.success) {
      error.value = validation.error
      return false
    }

    const result = await withLoading(async () => {
      const created = await todoApiService.create({
        userId: 1,
        title: request.title.trim(),
        description: request.description.trim(),
        done: false,
        date: new Date().toISOString(),
        tags: []
      })
      const newTodo: TodoItem = {
        id: created.id,
        date: new Date(created.date),
        title: created.title,
        description: created.description,
        done: created.done
      }
      todos.value.push(newTodo)
      return true
    })

    if (result) {
      error.value = null
    }
    return result ?? false
  }

  const removeTodo = async (id: number): Promise<boolean> => {
    const result = await withLoading(async () => {
      await todoApiService.remove(id)
      const index = todos.value.findIndex(t => t.id === id)
      if (index !== -1) {
        todos.value.splice(index, 1)
      }
      return true
    })

    if (result) {
      error.value = null
    }
    return result ?? false
  }

  const toggleTodo = async (id: number): Promise<boolean> => {
    const found = TodoService.getTodoById(todos.value, id)
    if (!found.success) {
      error.value = found.error
      return false
    }
    const todo = found.data

    const newDone = !todo.done
    const result = await withLoading(async () => {
      await todoApiService.toggle(id, newDone)
      todo.done = newDone
      return true
    })

    if (result) {
      error.value = null
    }
    return result ?? false
  }

  const getTodoById = (id: number): TodoItem | undefined => {
    const result = TodoService.getTodoById(todos.value, id)
    return result.success ? result.data : undefined
  }

  function setFilter(value: TodoFilter): void {
    filter.value = value
  }

  function setSearchQuery(value: string): void {
    searchQuery.value = value
  }

  function clearSearch(): void {
    searchQuery.value = ''
  }

  return {
    todos, filter, searchQuery, loading, error,
    activeTodos, completedTodos, filteredTodos, searchedTodos,
    hasTodos, todoCounts,
    fetchTodos, addTodo, removeTodo, toggleTodo, getTodoById,
    setFilter, setSearchQuery, clearSearch, clearError
  }
})
