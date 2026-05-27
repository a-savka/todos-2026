import apiClient from './apiClient'
import type { ApiResponse, AuthResponse } from './types'

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
}

export const authService = {
  async login(data: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/login', data)
    return response.data
  },

  async register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/register', data)
    return response.data
  },

  async refreshToken(token: string): Promise<ApiResponse<{ token: string }>> {
    const response = await apiClient.post<ApiResponse<{ token: string }>>(
      '/refresh',
      { token }
    )
    return response.data
  }
}
