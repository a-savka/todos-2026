/**
 * Domain types for Todo application
 */

export interface TodoItem {
  id: number
  date: Date
  title: string
  description: string
  done: boolean
}

export type TodoFilter = 'all' | 'active' | 'done'

export interface TodoCreateRequest {
  title: string
  description: string
}

export interface TodoUpdateRequest {
  title?: string
  description?: string
  done?: boolean
}

export type TodoId = number

export const TODO_FILTERS: Record<TodoFilter, string> = {
  all: 'Все',
  active: 'Активные',
  done: 'Выполненные'
} as const

export const TODO_TITLE_MIN_LENGTH = 1
export const TODO_TITLE_MAX_LENGTH = 200
export const TODO_DESCRIPTION_MAX_LENGTH = 1000

export interface TodoValidationSchema {
  title: {
    minLength: number
    maxLength: number
    required: true
  }
  description: {
    maxLength: number
    required: false
  }
}

export const TODO_VALIDATION_SCHEMA: TodoValidationSchema = {
  title: {
    minLength: TODO_TITLE_MIN_LENGTH,
    maxLength: TODO_TITLE_MAX_LENGTH,
    required: true
  },
  description: {
    maxLength: TODO_DESCRIPTION_MAX_LENGTH,
    required: false
  }
} as const
