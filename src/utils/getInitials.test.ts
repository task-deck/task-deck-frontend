import { getInitials } from './getInitials'

describe('getInitials', () => {
  /**
   * @test
   * Uses the first and last word, however the words are separated.
   */
  it.each([
    ['Mara Chen', 'MC'],
    ['mara van der chen', 'MC'],
    ['mara.chen@acme.com', 'MC'],
  ])('reads %j as %j', (name, initials) => {
    expect(getInitials(name)).toBe(initials)
  })

  /**
   * @test
   * A single word gives its first two letters; an empty name gives nothing.
   */
  it('handles single words and empty names', () => {
    expect(getInitials('jordan')).toBe('JO')
    expect(getInitials('')).toBe('')
  })
})
