import { ref, type Ref } from 'vue'
import type { AppError } from '../types/errors'
import { createUnknownError } from '../types/errors'

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'

export interface UseAsyncReturn<T> {
  data: Ref<T | null>
  status: Ref<AsyncStatus>
  error: Ref<AppError | null>
  isLoading: Ref<boolean>
  isSuccess: Ref<boolean>
  isError: Ref<boolean>
  execute: (...args: unknown[]) => Promise<T | undefined>
  reset: () => void
}

export function useAsync<T>(
  fn: (...args: unknown[]) => Promise<T>
): UseAsyncReturn<T> {
  const data = ref<T | null>(null) as Ref<T | null>
  const status = ref<AsyncStatus>('idle')
  const error = ref<AppError | null>(null)

  const isLoading = ref(false)
  const isSuccess = ref(false)
  const isError = ref(false)

  async function execute(...args: unknown[]): Promise<T | undefined> {
    status.value = 'loading'
    isLoading.value = true
    isSuccess.value = false
    isError.value = false
    error.value = null

    try {
      const result = await fn(...args)
      data.value = result
      status.value = 'success'
      isSuccess.value = true
      return result
    } catch (e) {
      const appError = e instanceof Error
        ? createUnknownError(e)
        : createUnknownError(new Error(String(e)))
      error.value = appError
      status.value = 'error'
      isError.value = true
      return undefined
    } finally {
      isLoading.value = false
    }
  }

  function reset(): void {
    data.value = null
    status.value = 'idle'
    error.value = null
    isLoading.value = false
    isSuccess.value = false
    isError.value = false
  }

  return {
    data, status, error,
    isLoading, isSuccess, isError,
    execute, reset
  }
}
