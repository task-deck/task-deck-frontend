/**
 * Thin fetch wrapper for the backend API. Auth is cookie-based (httpOnly,
 * set by the API), so every request sends credentials and the app never
 * reads or stores tokens itself.
 *
 * @example
 * ```ts
 * const data = await apiRequest<Automation[]>('/automations')
 * await apiRequest('/auth/login', { method: 'POST', body: { username, password } })
 * ```
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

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

/** Reads `detail` (FastAPI) or `message` from an error body when it is a plain string. */
const getErrorMessage = (data: unknown): string | undefined => {
  if (!data || typeof data !== 'object') return undefined
  const { detail, message } = data as Record<string, unknown>
  if (typeof detail === 'string') return detail
  if (typeof message === 'string') return message
  return undefined
}

export async function apiRequest<T>(
  path: string,
  { body, headers, ...init }: RequestOptions = {},
): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  // 204 and other empty bodies parse to null.
  const data: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(response.status, getErrorMessage(data) ?? response.statusText)
  }
  return data as T
}
