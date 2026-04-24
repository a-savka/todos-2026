/**
 * API types for data transfer and responses
 */

import type { TodoItem, TodoId, TodoCreateRequest, TodoUpdateRequest } from './todo'

// Base API response wrapper
export interface ApiResponse<T> {
  data: T
  success: boolean
  message: string
}

// Paginated response (for future scalability)
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

// API request types for Todo operations
export type TodoCreateApiRequest = TodoCreateRequest
export type TodoUpdateApiRequest = TodoUpdateRequest

// API response types for Todo operations
export type TodoListResponse = ApiResponse<TodoItem[]>
export type TodoItemResponse = ApiResponse<TodoItem>
export type TodoDeleteResponse = ApiResponse<{ id: TodoId }>
export type TodoToggleResponse = ApiResponse<{ id: TodoId; done: boolean }>

// LocalStorage API types
export interface LocalStorageTodoData {
  todos: TodoItem[]
  lastUpdated: string
}

// Storage adapter interface
export interface StorageAdapter {
  get: <T>(key: string) => T | null
  set: <T>(key: string, value: T) => void
  remove: (key: string) => void
  clear: () => void
}
