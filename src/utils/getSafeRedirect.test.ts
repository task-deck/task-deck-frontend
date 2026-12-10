import { getSafeRedirect } from './getSafeRedirect'

describe('getSafeRedirect', () => {
  /**
   * @test
   * Keeps paths inside the app, including search and hash.
   */
  it('keeps in-app paths', () => {
    expect(getSafeRedirect('/runs?page=2#top')).toBe('/runs?page=2#top')
  })

  /**
   * @test
   * Falls back for missing values, external URLs and protocol-relative paths.
   */
  it.each([undefined, '', 'https://evil.example', '//evil.example', '/\\evil.example', 'runs'])(
    'falls back for %j',
    (target) => {
      expect(getSafeRedirect(target)).toBe('/dashboard')
    },
  )

  /**
   * @test
   * Uses the given fallback.
   */
  it('uses a custom fallback', () => {
    expect(getSafeRedirect(undefined, '/')).toBe('/')
  })
})
