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
 * Never refreshed and retried on 401: login (bad credentials), refresh itself (dead session),
 * logout (only needs the refresh cookie; refreshing first would be wasted work) and
 * accept-invitation (signed out: a 401 means a bad link, not an expired session).
 */
const NO_REFRESH_PATHS = new Set([
  '/auth/login',
  '/auth/logout',
  '/auth/accept-invitation',
  REFRESH_PATH,
])

export class ApiError extends Error {
  readonly status: number
  /**
   * Per-field messages from a FastAPI validation error (422), keyed by the
   * field name (the last part of `loc`, e.g. "email"). Empty otherwise.
   */
  readonly fieldErrors: Readonly<Record<string, string>>

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

interface ValidationIssue {
  loc?: unknown[]
  msg?: unknown
}

const isValidationIssue = (item: unknown): item is ValidationIssue =>
  !!item && typeof item === 'object' && typeof (item as ValidationIssue).msg === 'string'

/** FastAPI 422 `detail`: [{ loc: ['body', 'email'], msg: '...' }, ...] → { email: '...' }. */
const getFieldErrors = (data: unknown): Record<string, string> => {
  const detail = (data as { detail?: unknown } | null)?.detail
  if (!Array.isArray(detail)) return {}
  const fields: Record<string, string> = {}
  for (const issue of detail.filter(isValidationIssue)) {
    const field = issue.loc?.at(-1)
    if (typeof field === 'string' && !(field in fields)) fields[field] = String(issue.msg)
  }
  return fields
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

/**
 * Reads `detail` (FastAPI) or `message` from an error body. For a FastAPI
 * validation error (`detail` is a list) it uses the first issue's `msg`.
 */
const getErrorMessage = (data: unknown): string | undefined => {
  if (!data || typeof data !== 'object') return undefined
  const { detail, message } = data as Record<string, unknown>
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    const first = detail.find(isValidationIssue)
    if (first) return String(first.msg)
  }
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
    throw new ApiError(
      response.status,
      getErrorMessage(data) ?? response.statusText,
      getFieldErrors(data),
    )
  }
  return data as T
}
