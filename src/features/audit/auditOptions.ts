/**
 * Fallback options for the Activity filters, shown until GET /audit/filters
 * answers (or if it fails), so both dropdowns always work and default to "All".
 * The real lists come from the API (useAuditFilterOptions). Module constants,
 * so memoized Dropdowns don't re-render.
 *
 */

import type { DropdownOption } from '@/components/Dropdown'
import { auditStrings as strings } from '@/constants/strings'
import type { AuditFilterOptions } from './types'

export const allCategoriesOption: DropdownOption = { value: '', label: strings.allCategories }
export const allOutcomesOption: DropdownOption = { value: '', label: strings.allOutcomes }

export const fallbackFilterOptions: AuditFilterOptions = {
  activityTypes: [allCategoriesOption],
  outcomes: [allOutcomesOption],
}
