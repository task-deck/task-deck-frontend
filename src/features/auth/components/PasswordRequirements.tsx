/**
 * Live checklist under a new-password field: each rule shows red with a cross
 * until the password meets it, then green with a tick. Colour is never the
 * only signal: the icon changes, and screen readers hear "met" / "not met".
 *
 * Memoized: re-renders only when the password changes, not on other form state.
 *
 */

import { Check, X } from 'lucide-react'
import { memo } from 'react'
import { Caption } from '@/components/Typography'
import { passwordRuleStrings as strings } from '@/constants/strings'
import { PASSWORD_RULES } from '../passwordRules'
import styles from './PasswordRequirements.module.scss'

interface PasswordRequirementsProps {
  password: string
  id?: string
}

function PasswordRequirements({ password, id }: PasswordRequirementsProps) {
  return (
    <ul id={id} className={styles.list} aria-label={strings.listLabel}>
      {PASSWORD_RULES.map(({ id: ruleId, label, test }) => {
        const met = test(password)
        const Icon = met ? Check : X
        return (
          <li key={ruleId} className={styles.rule} data-met={met}>
            <Icon className={styles.icon} size={14} strokeWidth={2.5} aria-hidden="true" />
            <Caption as="span">
              {label}
              <span className={styles.srOnly}>{met ? strings.met : strings.notMet}</span>
            </Caption>
          </li>
        )
      })}
    </ul>
  )
}

export default memo(PasswordRequirements)
