/**
 * Dropdown options for the Users filters. Module constants, so memoized
 * Dropdowns don't re-render. Role options come from the API (useRoleOptions).
 *
 */

import type { DropdownOption } from '@/components/Dropdown'
import { usersStrings as strings } from '@/constants/strings'
import type { UserStatus } from './types'

export const allRolesOption: DropdownOption = { value: '', label: strings.allRoles }

export const statusFilterOptions: readonly DropdownOption[] = [
  { value: '', label: strings.allStatuses },
  ...(Object.entries(strings.statusLabels) as [UserStatus, string][]).map(([value, label]) => ({
    value,
    label,
  })),
]
