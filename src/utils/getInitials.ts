/**
 * Up to two uppercase initials for an avatar: first and last word of a name, or
 * the first two letters of a single word. Email addresses use the part before the @.
 *
 */

export const getInitials = (name: string): string => {
  const words = name
    .split('@')[0]
    .split(/[\s._-]+/)
    .filter(Boolean)
  const initials =
    words.length > 1 ? `${words[0][0]}${words[words.length - 1][0]}` : (words[0] ?? '').slice(0, 2)

  return initials.toUpperCase()
}
