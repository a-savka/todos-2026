import axios, { type AxiosInstance, type AxiosError, type InternalAxiosRequestConfig } from 'axios'

const MAX_RETRIES = 2
const RETRY_DELAY = 1000
const CACHE_TTL = 30000

interface CacheEntry {
  data: unknown
  timestamp: number
}

const cache = new Map<string, CacheEntry>()

function getCacheKey(config: InternalAxiosRequestConfig): string {
  return `${config.method}:${config.url}:${JSON.stringify(config.params || {})}`
}

function isCacheable(method: string | undefined): boolean {
  return method === 'get' || method === undefined
}

function getFromCache(key: string): unknown | null {
  const entry = cache.get(key)
  if (!entry) return null
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    cache.delete(key)
    return null
  }
  return entry.data
}

function setCache(key: string, data: unknown): void {
  cache.set(key, { data, timestamp: Date.now() })
}

function isNetworkError(error: AxiosError): boolean {
  return !error.response && error.code !== 'ERR_CANCELED'
}

let _tokenGetter: (() => string | null) | null = null

export function setTokenGetter(fn: () => string | null): void {
  _tokenGetter = fn
}

export function invalidateCache(pattern?: string): void {
  if (!pattern) {
    cache.clear()
    return
  }
  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key)
    }
  }
}

const apiClient: AxiosInstance = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000
})

apiClient.interceptors.request.use(
  (config) => {
    const token = _tokenGetter?.()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    if (isCacheable(config.method)) {
      const key = getCacheKey(config)
      const cached = getFromCache(key)
      if (cached !== null) {
        config.adapter = () =>
          Promise.resolve({
            data: cached,
            status: 200,
            statusText: 'OK',
            headers: {},
            config
          })
      }
    }

    return config
  },
  (error) => Promise.reject(error)
)

apiClient.interceptors.response.use(
  (response) => {
    if (isCacheable(response.config.method)) {
      const key = getCacheKey(response.config)
      setCache(key, response.data)
    }
    return response
  },
  async (error: AxiosError) => {
    const config = error.config as InternalAxiosRequestConfig & { _retryCount?: number }

    if (error.response?.status === 401 && !config.url?.includes('/login')) {
      const { useUserStore } = await import('../stores/userStore')
      const userStore = useUserStore()
      userStore.logout()
      const router = await import('../router').then(m => m.default)
      router.push('/login')
      return Promise.reject(error)
    }

    const retryCount = config._retryCount || 0
    if (isNetworkError(error) && retryCount < MAX_RETRIES) {
      config._retryCount = retryCount + 1
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * (retryCount + 1)))
      return apiClient(config)
    }

    const { useUiStore } = await import('../stores/uiStore')
    const uiStore = useUiStore()
    const message = error.response
      ? (error.response.data as { message?: string })?.message || `Error ${error.response.status}`
      : 'Network error — check your connection'

    uiStore.addNotification(message, 'negative')

    return Promise.reject(error)
  }
)

export default apiClient
