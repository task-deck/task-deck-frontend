import { act, renderHook, waitFor } from '@testing-library/react'
import { ApiError } from '@/api/client'
import { useAuthStore } from '@/store/auth'
import { getAuditFilters } from '../api/auditApi'
import { fallbackFilterOptions } from '../auditOptions'
import type { AuditFilterOptions } from '../types'
import { useAuditFilterOptions, useAuditFilterOptionsStore } from './useAuditFilterOptions'

vi.mock('../api/auditApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/auditApi')>()),
  getAuditFilters: vi.fn(),
}))

const getFiltersMock = vi.mocked(getAuditFilters)

const loaded: AuditFilterOptions = {
  activityTypes: [
    { value: '', label: 'All activity' },
    { value: 'auth', label: 'Sign-in' },
  ],
  outcomes: [
    { value: '', label: 'All outcomes' },
    { value: 'success', label: 'Success' },
  ],
}

const signedIn = {
  id: '1',
  username: 'admin',
  email: 'admin@example.com',
  displayName: 'Admin',
  role: 'workflow_admin',
  roleLabel: 'Workflow Admin',
  scope: 'org',
  timezoneDisplay: 'local' as const,
}

describe('useAuditFilterOptions', () => {
  beforeEach(() => {
    useAuditFilterOptionsStore.setState({ options: fallbackFilterOptions, status: 'idle' })
    getFiltersMock.mockReset().mockResolvedValue(loaded)
  })

  /**
   * @test
   * Shows "All" at once, then the API's options.
   */
  it('starts with the "All" fallbacks and then shows the API options', async () => {
    const { result } = renderHook(() => useAuditFilterOptions())

    expect(result.current).toBe(fallbackFilterOptions)
    await waitFor(() => expect(result.current).toBe(loaded))
  })

  /**
   * @test
   * Several users at once share one request, and remounting doesn't refetch.
   */
  it('fetches once per session', async () => {
    const first = renderHook(() => useAuditFilterOptions())
    renderHook(() => useAuditFilterOptions())
    await waitFor(() => expect(first.result.current).toBe(loaded))

    first.unmount()
    renderHook(() => useAuditFilterOptions())

    expect(getFiltersMock).toHaveBeenCalledTimes(1)
  })

  /**
   * @test
   * A failure keeps the "All" fallbacks; the next mount tries again.
   */
  it('keeps the fallbacks on failure and retries on the next mount', async () => {
    getFiltersMock.mockRejectedValueOnce(new ApiError(403, 'Workflow Admin role required'))
    const first = renderHook(() => useAuditFilterOptions())
    await waitFor(() => expect(useAuditFilterOptionsStore.getState().status).toBe('error'))
    expect(first.result.current).toBe(fallbackFilterOptions)

    first.unmount()
    const second = renderHook(() => useAuditFilterOptions())

    await waitFor(() => expect(second.result.current).toBe(loaded))
    expect(getFiltersMock).toHaveBeenCalledTimes(2)
  })

  /**
   * @test
   * Signing out forgets the options, and drops a response still in flight.
   */
  it('clears the options on sign-out', async () => {
    act(() => useAuthStore.setState({ user: signedIn, modules: [] }))
    let resolve: (options: AuditFilterOptions) => void = () => {}
    getFiltersMock.mockReturnValueOnce(new Promise((done) => (resolve = done)))
    renderHook(() => useAuditFilterOptions())

    act(() => useAuthStore.setState({ user: null, modules: [] }))
    await act(async () => resolve(loaded))

    expect(useAuditFilterOptionsStore.getState()).toMatchObject({
      options: fallbackFilterOptions,
      status: 'idle',
    })
  })
})
