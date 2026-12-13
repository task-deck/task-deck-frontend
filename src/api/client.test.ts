import { apiRequest, ApiError, setSessionExpiredHandler } from './client'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

/** Path of each fetch call, in order. */
const calledPaths = (fetchMock: ReturnType<typeof vi.fn>) =>
  fetchMock.mock.calls.map(([url]) => new URL(String(url), 'http://localhost').pathname)

describe('apiRequest', () => {
  const onExpired = vi.fn()

  beforeEach(() => {
    onExpired.mockReset()
    setSessionExpiredHandler(onExpired)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  /**
   * @test
   * An expired access cookie is refreshed and the request retried.
   */
  it('refreshes the session on 401 and retries', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ detail: 'expired' }, 401))
      .mockResolvedValueOnce(json({ ok: true }))
      .mockResolvedValueOnce(json({ items: [1] }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/automations')).resolves.toEqual({ items: [1] })
    expect(calledPaths(fetchMock)).toEqual(['/automations', '/auth/refresh', '/automations'])
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ method: 'POST', credentials: 'include' })
    expect(onExpired).not.toHaveBeenCalled()
  })

  /**
   * @test
   * Requests that fail together share one refresh (the refresh token rotates).
   */
  it('shares one refresh between concurrent requests', async () => {
    let refreshes = 0
    const authorized = new Set<string>()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string) => {
        const url = new URL(input, 'http://localhost').pathname
        if (url === '/auth/refresh') {
          refreshes += 1
          await Promise.resolve()
          authorized.add('yes')
          return json({ ok: true })
        }
        return authorized.size ? json({ url }) : json({}, 401)
      }),
    )

    const results = await Promise.all([apiRequest('/a'), apiRequest('/b'), apiRequest('/c')])

    expect(results).toEqual([{ url: '/a' }, { url: '/b' }, { url: '/c' }])
    expect(refreshes).toBe(1)
  })

  /**
   * @test
   * A failed refresh ends the session and surfaces the original 401.
   */
  it.each([401, 403])('ends the session when refresh returns %i', async (status) => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(json({ detail: 'expired' }, 401))
        .mockResolvedValueOnce(json({ detail: 'nope' }, status)),
    )

    await expect(apiRequest('/automations')).rejects.toMatchObject({ status: 401 })
    expect(onExpired).toHaveBeenCalledOnce()
  })

  /**
   * @test
   * A 401 from login means wrong credentials, so it isn't refreshed.
   */
  it('returns null for an empty 204 response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })))

    await expect(apiRequest('/auth/logout', { method: 'POST' })).resolves.toBeNull()
  })

  /**
   * @test
   * Logout only needs the refresh cookie, so a 401 from it isn't refreshed.
   */
  it('does not refresh a failed logout', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json({ detail: 'expired' }, 401))
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/auth/logout', { method: 'POST' })).rejects.toBeInstanceOf(ApiError)
    expect(calledPaths(fetchMock)).toEqual(['/auth/logout'])
    expect(onExpired).not.toHaveBeenCalled()
  })

  /**
   * @test
   * A 401 from login means wrong credentials, so it isn't refreshed.
   */
  it('does not refresh a failed login', async () => {
    const fetchMock = vi.fn().mockResolvedValue(json({ detail: 'Invalid credentials' }, 401))
    vi.stubGlobal('fetch', fetchMock)

    const request = apiRequest('/auth/login', { method: 'POST', body: { username: 'a' } })

    await expect(request).rejects.toBeInstanceOf(ApiError)
    expect(calledPaths(fetchMock)).toEqual(['/auth/login'])
    expect(onExpired).not.toHaveBeenCalled()
  })
})
