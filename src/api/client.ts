/**
 * Thin fetch wrapper for the backend API. Auth is cookie-based (httpOnly,
 * set by the API), so every request sends credentials and the app never
 * reads or stores tokens itself.
 *
 * When a request gets 401 (access cookie expired), the client calls
 * POST /auth/refresh once and retries the request. Requests that fail
 * together share one refresh call, because the API rotates the refresh token
 * and a second call with the old one would be rejected. If the refresh fails,
 * the handler set with `setSessionExpiredHandler` runs (sign out, go to login).
 *
 * @example
 * ```ts
 * const data = await apiRequest<Automation[]>('/automations')
 * await apiRequest('/auth/login', { method: 'POST', body: { username, password } })
 * ```
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

const REFRESH_PATH = '/auth/refresh'

/**
 * Never refreshed and retried on 401: login (bad credentials), refresh itself (dead session)
 * and logout (only needs the refresh cookie; refreshing first would be wasted work).
 */
const NO_REFRESH_PATHS = new Set(['/auth/login', '/auth/logout', REFRESH_PATH])

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  /** Sent as JSON. */
  body?: unknown
}

let onSessionExpired: (() => void) | undefined

/** Called once the session can't be refreshed (refresh token missing, expired, revoked, or account disabled). */
export const setSessionExpiredHandler = (handler: () => void) => {
  onSessionExpired = handler
}

/** Reads `detail` (FastAPI) or `message` from an error body when it is a plain string. */
const getErrorMessage = (data: unknown): string | undefined => {
  if (!data || typeof data !== 'object') return undefined
  const { detail, message } = data as Record<string, unknown>
  if (typeof detail === 'string') return detail
  if (typeof message === 'string') return message
  return undefined
}

let refreshPromise: Promise<boolean> | null = null

/** Rotates the auth cookies. Concurrent callers share the call in flight. */
const refreshSession = (): Promise<boolean> => {
  refreshPromise ??= fetch(`${BASE_URL}${REFRESH_PATH}`, {
    method: 'POST',
    credentials: 'include',
  })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshPromise = null
    })
  return refreshPromise
}

export async function apiRequest<T>(
  path: string,
  { body, headers, ...init }: RequestOptions = {},
): Promise<T> {
  const send = () =>
    fetch(`${BASE_URL}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })

  let response = await send()

  if (response.status === 401 && !NO_REFRESH_PATHS.has(path)) {
    if (await refreshSession()) {
      response = await send()
    } else {
      onSessionExpired?.()
    }
  }

  // 204 and other empty bodies parse to null.
  const data: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(response.status, getErrorMessage(data) ?? response.statusText)
  }
  return data as T
}
