import apiClient, { invalidateCache } from './apiClient'
import type { ApiResponse, TodoCreateApiPayload, TodoUpdateApiPayload, TodoApiResponse } from './types'

export const todoApiService = {
  async fetchAll(): Promise<TodoApiResponse[]> {
    const response = await apiClient.get<ApiResponse<TodoApiResponse[]>>('/todos')
    return response.data.data ?? response.data
  },

  async fetchById(id: number): Promise<TodoApiResponse> {
    const response = await apiClient.get<ApiResponse<TodoApiResponse>>(`/todos/${id}`)
    return response.data.data ?? (response.data as unknown as TodoApiResponse)
  },

  async create(payload: TodoCreateApiPayload): Promise<TodoApiResponse> {
    const response = await apiClient.post<ApiResponse<TodoApiResponse>>('/todos', payload)
    invalidateCache('todos')
    return response.data.data ?? (response.data as unknown as TodoApiResponse)
  },

  async update(id: number, payload: TodoUpdateApiPayload): Promise<TodoApiResponse> {
    const response = await apiClient.patch<ApiResponse<TodoApiResponse>>(`/todos/${id}`, payload)
    invalidateCache('todos')
    return response.data.data ?? (response.data as unknown as TodoApiResponse)
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(`/todos/${id}`)
    invalidateCache('todos')
  },

  async toggle(id: number, done: boolean): Promise<TodoApiResponse> {
    return todoApiService.update(id, { done })
  }
}
