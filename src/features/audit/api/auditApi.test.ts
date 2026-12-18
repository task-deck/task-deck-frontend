import { getAuditFilters, listAuditEvents } from './auditApi'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const stubFetch = (response: Response) => {
  const fetchMock = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('getAuditFilters', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  /**
   * @test
   * Keeps the API's order and labels; the null-valued "All" entry becomes ''.
   */
  it('maps the options in order, with "All" as an empty value', async () => {
    const fetchMock = stubFetch(
      json({
        activity_types: [
          { label: 'All activity' },
          { value: 'auth', label: 'Sign-in' },
          { value: 'user', label: 'Users' },
        ],
        outcomes: [
          { value: null, label: 'All outcomes' },
          { value: 'success', label: 'Success' },
          { value: 'failure', label: 'Failure' },
          { value: 'denied', label: 'Denied' },
        ],
      }),
    )

    await expect(getAuditFilters()).resolves.toEqual({
      activityTypes: [
        { value: '', label: 'All activity' },
        { value: 'auth', label: 'Sign-in' },
        { value: 'user', label: 'Users' },
      ],
      outcomes: [
        { value: '', label: 'All outcomes' },
        { value: 'success', label: 'Success' },
        { value: 'failure', label: 'Failure' },
        { value: 'denied', label: 'Denied' },
      ],
    })
    expect(new URL(String(fetchMock.mock.calls[0][0]), 'http://localhost').pathname).toBe(
      '/audit/filters',
    )
  })

  /**
   * @test
   * Malformed and repeated entries are skipped; a missing "All" is supplied
   * and "All" is always first.
   */
  it('skips bad entries and always starts with "All"', async () => {
    stubFetch(
      json({
        activity_types: [
          { value: 'auth', label: 'Sign-in' },
          { value: 'auth', label: 'Sign-in again' },
          { value: 'x' },
          null,
          { value: 42, label: 'Number' },
        ],
        outcomes: [{ value: 'success', label: 'Success' }, { label: 'All outcomes' }],
      }),
    )

    await expect(getAuditFilters()).resolves.toEqual({
      activityTypes: [
        { value: '', label: 'All activity' },
        { value: 'auth', label: 'Sign-in' },
      ],
      outcomes: [
        { value: '', label: 'All outcomes' },
        { value: 'success', label: 'Success' },
      ],
    })
  })

  /**
   * @test
   * A missing list still gives a working "All" dropdown.
   */
  it('falls back to "All" when a list is missing', async () => {
    stubFetch(json({}))

    await expect(getAuditFilters()).resolves.toEqual({
      activityTypes: [{ value: '', label: 'All activity' }],
      outcomes: [{ value: '', label: 'All outcomes' }],
    })
  })
})

describe('listAuditEvents', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  /**
   * @test
   * "All" ('') leaves category and outcome out; a chosen value is sent.
   */
  it('sends only the chosen filters', async () => {
    const page = { items: [], total: 0, page: 1, page_size: 10, total_pages: 0, as_of: 'now' }
    const fetchMock = stubFetch(json(page))
    fetchMock.mockImplementation(async () => json(page))

    await listAuditEvents({ page: 1, pageSize: 10, q: '', category: '', outcome: '' })
    await listAuditEvents({ page: 1, pageSize: 10, q: '', category: 'auth', outcome: 'denied' })

    const [all, chosen] = fetchMock.mock.calls.map(
      ([url]) => new URL(String(url), 'http://localhost').searchParams,
    )
    expect(all.has('category')).toBe(false)
    expect(all.has('outcome')).toBe(false)
    expect(chosen.get('category')).toBe('auth')
    expect(chosen.get('outcome')).toBe('denied')
  })
})
