/**
 * Square avatar with a person's initials. Decorative: always show or announce
 * the name next to it.
 *
 * @example
 * ```tsx
 * import Avatar from '@/components/Avatar'
 *
 * export default function Owner() {
 *   return <Avatar name="Morgan Chen" />
 * }
 * ```
 */

import clsx from 'clsx'
import { memo } from 'react'
import { Tag } from '@/components/Typography'
import { getInitials } from '@/utils/getInitials'
import styles from './Avatar.module.scss'

/**
 * Define the props available for the Avatar component.
 */
interface AvatarProps {
  name: string
  className?: string
}

function Avatar({ name, className }: AvatarProps) {
  return (
    <Tag className={clsx(styles.avatar, className)} aria-hidden="true">
      {getInitials(name)}
    </Tag>
  )
}

export default memo(Avatar)
