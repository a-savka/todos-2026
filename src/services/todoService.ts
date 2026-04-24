import type {
  TodoItem,
  TodoCreateRequest,
  TodoId,
  TodoFilter
} from '../types/todo'
import type { Result } from '../types/errors'
import {
  createValidationError,
  createNotFoundError,
  success,
  failure
} from '../types/errors'
import {
  TODO_TITLE_MIN_LENGTH,
  TODO_TITLE_MAX_LENGTH,
  TODO_DESCRIPTION_MAX_LENGTH
} from '../types/todo'

/**
 * TodoService — business logic layer for Todo operations.
 * Handles validation, CRUD operations, and filtering.
 */
export class TodoService {
  /**
   * Validate todo creation request
   */
  static validateCreateRequest(request: TodoCreateRequest): Result<void> {
    const { title, description } = request

    if (!title || title.trim().length < TODO_TITLE_MIN_LENGTH) {
      return failure(
        createValidationError(
          'title',
          title,
          `minLength: ${TODO_TITLE_MIN_LENGTH}`,
          'Title is required and must not be empty'
        )
      )
    }

    if (title.length > TODO_TITLE_MAX_LENGTH) {
      return failure(
        createValidationError(
          'title',
          title,
          `maxLength: ${TODO_TITLE_MAX_LENGTH}`,
          `Title must be at most ${TODO_TITLE_MAX_LENGTH} characters`
        )
      )
    }

    if (description.length > TODO_DESCRIPTION_MAX_LENGTH) {
      return failure(
        createValidationError(
          'description',
          description,
          `maxLength: ${TODO_DESCRIPTION_MAX_LENGTH}`,
          `Description must be at most ${TODO_DESCRIPTION_MAX_LENGTH} characters`
        )
      )
    }

    return success(undefined)
  }

  /**
   * Create a new TodoItem from request data
   */
  static createTodo(request: TodoCreateRequest): Result<TodoItem> {
    const validation = this.validateCreateRequest(request)

    if (!validation.success) {
      return validation
    }

    const newTodo: TodoItem = {
      id: Date.now(),
      date: new Date(),
      title: request.title.trim(),
      description: request.description.trim(),
      done: false
    }

    return success(newTodo)
  }

  /**
   * Toggle todo done status
   */
  static toggleTodo(todos: TodoItem[], id: TodoId): Result<TodoItem[]> {
    const todo = todos.find(t => t.id === id)

    if (!todo) {
      return failure(createNotFoundError('Todo', id))
    }

    todo.done = !todo.done

    return success(todos)
  }

  /**
   * Remove todo by id
   */
  static removeTodo(todos: TodoItem[], id: TodoId): Result<TodoItem[]> {
    const index = todos.findIndex(t => t.id === id)

    if (index === -1) {
      return failure(createNotFoundError('Todo', id))
    }

    todos.splice(index, 1)

    return success(todos)
  }

  /**
   * Filter todos by status
   */
  static filterTodos(todos: TodoItem[], filter: TodoFilter): TodoItem[] {
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.done)
      case 'done':
        return todos.filter(todo => todo.done)
      case 'all':
      default:
        return todos
    }
  }

  /**
   * Search todos by query (matches title and description)
   */
  static searchTodos(todos: TodoItem[], query: string): TodoItem[] {
    const trimmedQuery = query.trim().toLowerCase()

    if (!trimmedQuery) {
      return todos
    }

    return todos.filter(
      todo =>
        todo.title.toLowerCase().includes(trimmedQuery) ||
        todo.description.toLowerCase().includes(trimmedQuery)
    )
  }

  /**
   * Get todo by id
   */
  static getTodoById(todos: TodoItem[], id: TodoId): Result<TodoItem> {
    const todo = todos.find(t => t.id === id)

    if (!todo) {
      return failure(createNotFoundError('Todo', id))
    }

    return success(todo)
  }

  /**
   * Get todos count
   */
  static getCounts(todos: TodoItem[]): {
    total: number
    active: number
    done: number
  } {
    const active = todos.filter(t => !t.done).length
    return {
      total: todos.length,
      active,
      done: todos.length - active
    }
  }
}
