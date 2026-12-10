/**
 * Account button in the AppHeader and the panel it opens. Below the container's
 * lg width only the avatar shows; the panel always has the full name.
 * Escape, a click outside or tabbing away closes the panel.
 *
 */

import clsx from 'clsx'
import { ChevronDown, LogOut } from 'lucide-react'
import { useEffect, useRef, useState, type FocusEvent } from 'react'
import Avatar from '@/components/Avatar'
import Button from '@/components/Button'
import { BodySmall, Caption, ControlText } from '@/components/Typography'
import { appHeaderStrings as strings } from '@/constants/strings'
import styles from './AppHeader.module.scss'

const CHEVRON_SIZE = 14

interface UserMenuProps {
  name: string
  role?: string
  onSignOut: () => void
}

export default function UserMenu({ name, role, onSignOut }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  // relatedTarget is null when focus leaves by mouse, which handlePointerDown already covers.
  const handleBlur = ({ currentTarget, relatedTarget }: FocusEvent<HTMLDivElement>) => {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) setIsOpen(false)
  }

  return (
    <div ref={rootRef} className={styles.userMenu} onBlur={handleBlur}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.userButton}
        aria-label={strings.accountMenu}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Avatar name={name} />
        <ControlText truncate className={styles.userLabel}>
          {role ?? name}
        </ControlText>
        <ChevronDown
          className={clsx(styles.chevron, isOpen && styles.chevronOpen)}
          size={CHEVRON_SIZE}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className={styles.userPanel}>
          <div className={styles.userDetails}>
            <BodySmall truncate>{name}</BodySmall>
            {role && (
              <Caption color="muted" truncate>
                {role}
              </Caption>
            )}
          </div>
          <Button variant="secondary" fullWidth startIcon={LogOut} onClick={onSignOut}>
            {strings.signOut}
          </Button>
        </div>
      )}
    </div>
  )
}
