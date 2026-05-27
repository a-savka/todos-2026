import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { AppError } from '../types/errors'
import { useLocalStorage } from '../composables/useLocalStorage'
import { createLoadingState } from './helpers'
import { authService } from '../services/authService'
import { setTokenGetter, invalidateCache } from '../services/apiClient'

export interface User {
  id: number
  username: string
  email: string
  avatar?: string
}

export interface UserSettings {
  language: string
  itemsPerPage: number
  showCompleted: boolean
}

const DEFAULT_SETTINGS: UserSettings = {
  language: 'ru',
  itemsPerPage: 10,
  showCompleted: true
}

export const useUserStore = defineStore('user', () => {
  const currentUser = useLocalStorage<User | null>('user-current', null)
  const token = useLocalStorage<string | null>('user-token', null)
  const settings = useLocalStorage<UserSettings>('user-settings', { ...DEFAULT_SETTINGS })
  const loading = ref(false)
  const error = ref<AppError | null>(null)
  const { withLoading, clearError } = createLoadingState()

  const isAuthenticated = computed(() => currentUser.value !== null && token.value !== null)
  const username = computed(() => currentUser.value?.username ?? '')
  const userSettings = computed(() => settings.value)

  function getToken(): string | null {
    return token.value
  }

  setTokenGetter(getToken)

  async function login(usernameInput: string, password: string): Promise<boolean> {
    const result = await withLoading(async () => {
      const response = await authService.login({ username: usernameInput, password })
      currentUser.value = response.data.user
      token.value = response.data.token
      return true
    }, (e) => {
      error.value = e
    })
    return result ?? false
  }

  function logout(): void {
    currentUser.value = null
    token.value = null
    invalidateCache()
  }

  function updateSettings(partial: Partial<UserSettings>): void {
    settings.value = { ...settings.value, ...partial }
  }

  function resetSettings(): void {
    settings.value = { ...DEFAULT_SETTINGS }
  }

  return {
    currentUser, isAuthenticated, username, settings, userSettings,
    token, loading, error,
    getToken, login, logout, updateSettings, resetSettings, clearError
  }
})
