/**
 * Action buttons for one row of the Users table. Which actions show depends
 * on the user's status: invited → Resend invite + Deactivate, active →
 * Deactivate + Reset access, deactivated → Activate.
 *
 */

import { memo } from 'react'
import Button from '@/components/Button'
import { usersStrings as strings } from '@/constants/strings'
import type { UserAction, UserStatus, WorkspaceUser } from '../types'
import styles from './UserRowActions.module.scss'

const actionsByStatus: Record<UserStatus, readonly UserAction[]> = {
  invited: ['resend', 'deactivate'],
  active: ['deactivate', 'resetAccess'],
  deactivated: ['activate'],
}

/** Unknown statuses get no actions until the frontend knows what they allow. */
const NO_ACTIONS: readonly UserAction[] = []

const actionLabels: Record<UserAction, string> = {
  resend: strings.actions.resend,
  activate: strings.actions.activate,
  deactivate: strings.actions.deactivate,
  resetAccess: strings.actions.resetAccess,
}

interface UserRowActionsProps {
  user: WorkspaceUser
  pending: boolean
  onAction: (action: UserAction, user: WorkspaceUser) => void
}

function UserRowActions({ user, pending, onAction }: UserRowActionsProps) {
  return (
    <div className={styles.actions}>
      {(actionsByStatus[user.status as UserStatus] ?? NO_ACTIONS).map((action) => (
        <Button
          key={action}
          variant="ghost"
          disabled={pending}
          // Visible label stays short; screen readers hear whose row it is.
          aria-label={`${actionLabels[action]}: ${user.name}`}
          onClick={() => onAction(action, user)}
        >
          {actionLabels[action]}
        </Button>
      ))}
    </div>
  )
}

export default memo(UserRowActions)
