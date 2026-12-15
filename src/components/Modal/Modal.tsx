/**
 * Modal dialog built on the native <dialog> element, so the browser traps focus,
 * makes the page behind it inert, closes on Escape and returns focus to the
 * control that opened it. Controlled with `open` / `onClose`; Escape, the close
 * button and a click on the backdrop all call `onClose`.
 *
 * Content mounts only while open, so forms inside start fresh each time.
 * Focus goes to the first element marked `data-autofocus`, else the first focusable one.
 * On phones the dialog fills the width and its body scrolls; the footer stays visible.
 *
 * @example
 * ```tsx
 * import Button from '@/components/Button'
 * import Modal from '@/components/Modal'
 *
 * export default function ConfirmDelete({ open, onClose }: { open: boolean; onClose: () => void }) {
 *   return (
 *     <Modal
 *       open={open}
 *       onClose={onClose}
 *       title="Delete schedule"
 *       footer={
 *         <>
 *           <Button variant="secondary" onClick={onClose}>Cancel</Button>
 *           <Button onClick={remove}>Delete</Button>
 *         </>
 *       }
 *     >
 *       This schedule will stop running.
 *     </Modal>
 *   )
 * }
 * ```
 */

import clsx from 'clsx'
import { X } from 'lucide-react'
import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { Heading5 } from '@/components/Typography'
import { modalStrings as strings } from '@/constants/strings'
import styles from './Modal.module.scss'

export type ModalSize = 'sm' | 'md' | 'lg'

/**
 * Define the props available for the Modal component.
 */
interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** Actions at the bottom, usually Buttons. Right-aligned; stacked full-width on phones. */
  footer?: ReactNode
  /** Max width: sm 28rem, md 36rem (default), lg 48rem. */
  size?: ModalSize
  /** Set false to keep it open on a backdrop click (e.g. while a form is submitting). */
  closeOnBackdrop?: boolean
  className?: string
}

export default function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
  className,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      // jsdom has no showModal / close.
      if (dialog.showModal) dialog.showModal()
      else dialog.setAttribute('open', '')
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    } else if (!open && dialog.open) {
      if (dialog.close) dialog.close()
      else dialog.removeAttribute('open')
    }
  }, [open])

  // Escape: let the parent decide, so `open` stays the source of truth.
  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    onClose()
  }

  // The surface fills the dialog, so a click that lands on the dialog itself is on the backdrop.
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (closeOnBackdrop && event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={clsx(styles.dialog, styles[size], className)}
      onCancel={handleCancel}
      onClick={handleClick}
    >
      {open && (
        <div className={styles.surface}>
          <header className={styles.header}>
            <Heading5 as="h2" id={titleId} color="default">
              {title}
            </Heading5>
            <button
              type="button"
              className={styles.close}
              aria-label={strings.close}
              onClick={onClose}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </header>
          <div className={styles.body}>{children}</div>
          {footer && <footer className={styles.footer}>{footer}</footer>}
        </div>
      )}
    </dialog>
  )
}
