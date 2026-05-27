import type { TodoItem } from '../types/todo'

export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
}

export interface AuthResponse {
  user: {
    id: number
    username: string
    email: string
  }
  token: string
}

export interface TodoApiResponse extends TodoItem {}

export interface TodoCreateApiPayload {
  userId: number
  title: string
  description: string
  done: boolean
  date: string
  tags: number[]
}

export interface TodoUpdateApiPayload {
  title?: string
  description?: string
  done?: boolean
  tags?: number[]
}

export interface ApiError {
  success: false
  message: string
  status?: number
}
