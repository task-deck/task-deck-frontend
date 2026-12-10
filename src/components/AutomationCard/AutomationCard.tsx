/**
 * One automation in the catalog: name, description, what the user has to provide,
 * its category, version and status, and the Run and View details actions.
 * Run only shows while the automation is available.
 *
 * Render cards as direct siblings: neighbouring cards share a border and read as
 * one list. Below the card's md width the actions move under the content.
 *
 * @example
 * ```tsx
 * import AutomationCard from '@/components/AutomationCard'
 *
 * export default function Catalog({ automations, onRun, onViewDetails }: CatalogProps) {
 *   return automations.map((automation) => (
 *     <AutomationCard
 *       key={automation.id}
 *       {...automation}
 *       onRun={onRun}
 *       onViewDetails={onViewDetails}
 *     />
 *   ))
 * }
 * ```
 */

import clsx from 'clsx'
import { memo } from 'react'
import Button from '@/components/Button'
import {
  Body,
  Heading4,
  HelperText,
  Label,
  Mono,
  OverlineSmall,
  type TypographyColor,
} from '@/components/Typography'
import { automationCardStrings as strings, type AutomationStatus } from '@/constants/strings'
import styles from './AutomationCard.module.scss'

/** Inputs listed on the card before the rest are cut off with an ellipsis. */
const MAX_VISIBLE_INPUTS = 2

const statusColors = {
  available: 'success',
  unavailable: 'warning',
} satisfies Record<AutomationStatus, TypographyColor>

export interface Automation {
  id: string
  name: string
  description: string
  /** What the user has to provide to run it. */
  inputs: readonly string[]
  category: string
  /** Version without the leading "v", e.g. "1.2.0". */
  version: string
  status: AutomationStatus
  /** Why the automation is unavailable. */
  statusNote?: string
}

/**
 * Define the props available for the AutomationCard component.
 * Callbacks receive the automation id, so one stable handler can serve the whole
 * list and memo can skip the cards that did not change.
 */
interface AutomationCardProps extends Automation {
  onRun?: (id: string) => void
  onViewDetails?: (id: string) => void
  className?: string
}

function AutomationCard({
  id,
  name,
  description,
  inputs,
  category,
  version,
  status,
  statusNote,
  onRun,
  onViewDetails,
  className,
}: AutomationCardProps) {
  const visibleInputs = inputs.slice(0, MAX_VISIBLE_INPUTS).join('; ')

  return (
    <article className={clsx(styles.card, className)}>
      <div className={styles.layout}>
        <div className={styles.content}>
          <Heading4 as="h2" className={styles.title}>
            {name}
          </Heading4>
          <Body className={styles.description}>{description}</Body>
          {statusNote && <HelperText color="secondary">{statusNote}</HelperText>}
          {inputs.length > 0 && (
            <HelperText color="secondary">
              <strong>{strings.youProvide}</strong> {visibleInputs}
              {inputs.length > MAX_VISIBLE_INPUTS && '…'}
            </HelperText>
          )}
          <div className={styles.meta}>
            <OverlineSmall color="muted">{category}</OverlineSmall>
            <Mono color="muted" className={styles.version}>
              v{version}
            </Mono>
            <Label as="span" color={statusColors[status]} className={styles.status}>
              {strings.statusLabels[status]}
            </Label>
          </div>
        </div>

        <div className={styles.actions}>
          {status === 'available' && (
            <Button
              fullWidth
              className={styles.action}
              aria-label={`${strings.run} ${name}`}
              onClick={() => onRun?.(id)}
            >
              {strings.run}
            </Button>
          )}
          <Button
            variant="secondary"
            fullWidth
            className={styles.action}
            aria-label={`${strings.viewDetails} ${name}`}
            onClick={() => onViewDetails?.(id)}
          >
            {strings.viewDetails}
          </Button>
        </div>
      </div>
    </article>
  )
}

export default memo(AutomationCard)
