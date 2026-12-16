/**
 * Rules a new password must meet. One list drives both the live checklist
 * under the field (PasswordRequirements) and the check on submit, so they
 * can't disagree. To change a rule, change it here (and in the API).
 */

import { PASSWORD_MIN_LENGTH, passwordRuleStrings as strings } from '@/constants/strings'

export interface PasswordRule {
  id: string
  label: string
  test: (password: string) => boolean
}

export const PASSWORD_RULES: readonly PasswordRule[] = [
  { id: 'length', label: strings.length, test: (p) => p.length >= PASSWORD_MIN_LENGTH },
  { id: 'upper', label: strings.upper, test: (p) => /\p{Lu}/u.test(p) },
  { id: 'lower', label: strings.lower, test: (p) => /\p{Ll}/u.test(p) },
  { id: 'number', label: strings.number, test: (p) => /\d/.test(p) },
  // Anything that isn't a letter, digit or space counts as a symbol.
  { id: 'symbol', label: strings.symbol, test: (p) => /[^\p{L}\d\s]/u.test(p) },
]

/** True when the password meets every rule. */
export const meetsPasswordRules = (password: string): boolean =>
  PASSWORD_RULES.every((rule) => rule.test(password))
