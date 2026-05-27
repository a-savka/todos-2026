import { useAsync, type UseAsyncReturn } from './useAsync'
import type { ApiResponse } from '../services/types'

export function useApi<T>(
  apiCall: (...args: unknown[]) => Promise<ApiResponse<T>>
): UseAsyncReturn<T> {
  const wrappedFn = async (...args: unknown[]): Promise<T> => {
    const response = await apiCall(...args)
    return response.data
  }

  return useAsync<T>(wrappedFn)
}
