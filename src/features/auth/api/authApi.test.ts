import { ApiError } from '@/api/client'
import { acceptInvitation, getCurrentUser } from './authApi'

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

describe('session timezone_display', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const me = (timezone_display?: string) =>
    json(
      {
        user: {
          id: '1',
          username: 'jordan.lee',
          email: 'jordan.lee@acme.com',
          display_name: 'Jordan Lee',
          role: 'employee',
          role_label: 'Business User',
          scope: 'personal',
          ...(timezone_display !== undefined && { timezone_display }),
        },
        modules: [],
      },
      200,
    )

  /**
   * @test
   * "utc" is kept; "local", a missing value or an unknown one mean local.
   */
  it.each([
    ['utc', 'utc'],
    ['local', 'local'],
    [undefined, 'local'],
    ['Asia/Kolkata', 'local'],
  ])('maps timezone_display %s to %s', async (sent, expected) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(me(sent)))

    const { user } = await getCurrentUser()

    expect(user.timezoneDisplay).toBe(expected)
  })
})

describe('acceptInvitation', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  /**
   * @test
   * POSTs the token and password as JSON and resolves on 204 (empty body).
   */
  it('posts the token and password and resolves on 204', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(acceptInvitation({ token: 'inv_abc', password: 'Welcome1!' })).resolves.toBe(null)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(new URL(String(url), 'http://localhost').pathname).toBe('/auth/accept-invitation')
    expect(init).toMatchObject({ method: 'POST', credentials: 'include' })
    expect(JSON.parse(init.body)).toEqual({ token: 'inv_abc', password: 'Welcome1!' })
  })

  /**
   * @test
   * A 400 (bad token) rejects with its status and is not refreshed or retried.
   */
  it('rejects with the API status on a bad token', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(json({ detail: 'Invalid or expired invitation token' }, 400))
    vi.stubGlobal('fetch', fetchMock)

    const error = await acceptInvitation({ token: 'used', password: 'Welcome1!' }).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 400, message: 'Invalid or expired invitation token' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  /**
   * @test
   * A 422 exposes the per-field message under the field's name.
   */
  it('maps a 422 to field errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        json(
          {
            detail: [
              {
                loc: ['body', 'password'],
                msg: 'String should have at least 8 characters',
                type: 'string_too_short',
              },
            ],
          },
          422,
        ),
      ),
    )

    const error = await acceptInvitation({ token: 'inv_abc', password: 'short' }).catch((e) => e)

    expect(error).toMatchObject({
      status: 422,
      fieldErrors: { password: 'String should have at least 8 characters' },
    })
  })
})
