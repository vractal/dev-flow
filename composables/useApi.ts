import type { FetchOptions } from 'ofetch'

export function useApi() {
  const token = useCookie('auth-token')

  function getHeaders(): Record<string, string> {
    return token.value ? { Authorization: `Token ${token.value}` } : {}
  }

  async function api<T>(url: string, options: FetchOptions = {}): Promise<T> {
    return $fetch<T>(url, {
      ...options,
      headers: {
        ...getHeaders(),
        ...(options.headers as Record<string, string> || {}),
      },
    })
  }

  return {
    api,
    getHeaders,
  }
}
