import { act, renderHook } from '@testing-library/react'
import { useBreakpointUp, useMediaQuery } from './useMediaQuery'

/** jsdom has no matchMedia; this fake lets tests flip `matches` and fire change. */
const mockMatchMedia = (initialMatches: boolean) => {
  let matches = initialMatches
  const listeners = new Set<() => void>()
  const matchMedia = vi.fn((query: string) => ({
    media: query,
    get matches() {
      return matches
    },
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }))
  vi.stubGlobal('matchMedia', matchMedia)

  return {
    matchMedia,
    listeners,
    setMatches: (next: boolean) => {
      matches = next
      listeners.forEach((listener) => listener())
    },
  }
}

describe('useMediaQuery', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  /**
   * @test
   * Returns whether the query currently matches.
   */
  it('returns the current match', () => {
    mockMatchMedia(true)
    const { result } = renderHook(() => useMediaQuery('(hover: hover)'))
    expect(result.current).toBe(true)
  })

  /**
   * @test
   * Re-renders when the query starts or stops matching.
   */
  it('updates when the match changes', () => {
    const media = mockMatchMedia(false)
    const { result } = renderHook(() => useMediaQuery('(hover: hover)'))

    act(() => media.setMatches(true))
    expect(result.current).toBe(true)
  })

  /**
   * @test
   * Removes its listener on unmount.
   */
  it('unsubscribes on unmount', () => {
    const media = mockMatchMedia(false)
    const { unmount } = renderHook(() => useMediaQuery('(hover: hover)'))

    unmount()
    expect(media.listeners.size).toBe(0)
  })

  /**
   * @test
   * useBreakpointUp queries the shared breakpoint token.
   */
  it('builds a min-width query from the breakpoint tokens', () => {
    const media = mockMatchMedia(true)
    renderHook(() => useBreakpointUp('lg'))
    expect(media.matchMedia).toHaveBeenCalledWith('(min-width: 64rem)')
  })
})
