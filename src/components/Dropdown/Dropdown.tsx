/**
 * Custom select dropdown with a styled option list. Follows the WAI-ARIA
 * "select-only combobox" pattern: arrow keys, Home/End, type-to-jump, Enter/Space
 * to pick, Escape to close, and screen reader roles. Works controlled (`value`)
 * or uncontrolled (`defaultValue`). Pass `name` to submit the value with a form.
 *
 * @example
 * ```tsx
 * import Dropdown from '@/components/Dropdown'
 * import { CircleCheck, CircleX } from 'lucide-react'
 *
 * const statusOptions = [
 *   { value: '', label: 'All statuses' },
 *   { value: 'succeeded', label: 'Succeeded', icon: CircleCheck },
 *   { value: 'failed', label: 'Failed', icon: CircleX },
 * ]
 *
 * export default function Filters() {
 *   const [status, setStatus] = useState('')
 *   return <Dropdown aria-label="Status" options={statusOptions} value={status} onChange={setStatus} />
 * }
 * ```
 */

import clsx from 'clsx'
import { ChevronDown, type LucideIcon } from 'lucide-react'
import {
  memo,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from 'react'
import { HelperText, Label } from '@/components/Typography'
import styles from './Dropdown.module.scss'

/** Matches max-height of .list in Dropdown.module.scss. */
const LIST_MAX_HEIGHT = 240
/** Gap in px between the trigger and the option list. */
const LIST_OFFSET = 4
/**
 * Only mark the list as a popover where it can be shown: browsers (and jsdom) without
 * showPopover still hide `[popover]` elements, which would leave the list invisible.
 * Without it the list falls back to plain fixed positioning.
 */
const SUPPORTS_POPOVER =
  typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype
const TYPEAHEAD_RESET_MS = 500

export interface DropdownOption {
  value: string
  label: string
  disabled?: boolean
  /** Lucide icon shown before the label. */
  icon?: LucideIcon
}

/**
 * Define the props available for the Dropdown component.
 * Keep `options` stable (module constant or useMemo) so memo can skip re-renders.
 */
interface DropdownProps {
  options: readonly DropdownOption[]
  /** Selected value (controlled). */
  value?: string
  /** Initial value when uncontrolled. */
  defaultValue?: string
  onChange?: (value: string) => void
  /** Visible label. Without it, pass `aria-label` so the control has an accessible name. */
  label?: string
  'aria-label'?: string
  /** Text shown while nothing is selected. */
  placeholder?: string
  helperText?: string
  error?: string
  required?: boolean
  disabled?: boolean
  /** Form field name; renders a hidden input holding the value. */
  name?: string
  id?: string
  className?: string
  ref?: Ref<HTMLButtonElement>
}

function Dropdown({
  options,
  value,
  defaultValue = '',
  onChange,
  label,
  'aria-label': ariaLabel,
  placeholder,
  helperText,
  error,
  required,
  disabled,
  name,
  id,
  className,
  ref,
}: DropdownProps) {
  const generatedId = useId()
  const triggerId = id ?? generatedId
  const listboxId = `${triggerId}-listbox`
  const helperTextId = `${triggerId}-helper-text`
  const errorId = `${triggerId}-error`
  const describedBy = clsx({ [helperTextId]: helperText, [errorId]: error }) || undefined
  const optionId = (index: number) => `${triggerId}-option-${index}`

  const [internalValue, setInternalValue] = useState(defaultValue)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom')
  const controlRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const typeahead = useRef({ query: '', timer: 0 })

  const selectedValue = value ?? internalValue
  const selectedIndex = options.findIndex((option) => option.value === selectedValue)
  const selectedOption = options[selectedIndex]

  // Show the list as a popover (browser top layer) pinned to the trigger, so no
  // scrolling or clipping ancestor (modal body, table card, toolbar) can cut it off,
  // and it sits above an open modal. Follows the trigger on scroll and resize.
  useLayoutEffect(() => {
    const list = listRef.current
    const control = controlRef.current
    if (!isOpen || !list || !control) return

    if (SUPPORTS_POPOVER && !list.matches(':popover-open')) list.showPopover()

    const position = () => {
      const rect = control.getBoundingClientRect()
      list.style.left = `${rect.left}px`
      list.style.width = `${rect.width}px`
      if (placement === 'top') {
        list.style.top = 'auto'
        list.style.bottom = `${window.innerHeight - rect.top + LIST_OFFSET}px`
      } else {
        list.style.top = `${rect.bottom + LIST_OFFSET}px`
        list.style.bottom = 'auto'
      }
    }

    position()
    window.addEventListener('resize', position)
    // Capture: catches scrolling in any ancestor, not just the window.
    window.addEventListener('scroll', position, true)
    return () => {
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [isOpen, placement])

  // Keep the highlighted option visible while moving through a long list.
  useEffect(() => {
    if (!isOpen || activeIndex < 0) return
    listRef.current?.children[activeIndex]?.scrollIntoView?.({ block: 'nearest' })
  }, [isOpen, activeIndex])

  useEffect(() => {
    const state = typeahead.current
    return () => window.clearTimeout(state.timer)
  }, [])

  /** First enabled option from `start`, walking by `step`; -1 when none. */
  const findEnabled = (start: number, step: 1 | -1) => {
    for (let index = start; index >= 0 && index < options.length; index += step) {
      if (!options[index].disabled) return index
    }
    return -1
  }

  const openList = (index = selectedIndex >= 0 ? selectedIndex : findEnabled(0, 1)) => {
    const rect = controlRef.current?.getBoundingClientRect()
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom
      setPlacement(spaceBelow < LIST_MAX_HEIGHT && rect.top > spaceBelow ? 'top' : 'bottom')
    }
    setActiveIndex(index)
    setIsOpen(true)
  }

  const closeList = () => setIsOpen(false)

  const selectOption = (index: number) => {
    const option = options[index]
    if (option && !option.disabled) {
      if (value === undefined) setInternalValue(option.value)
      if (option.value !== selectedValue) onChange?.(option.value)
    }
    closeList()
  }

  const moveActive = (step: 1 | -1) => {
    const next = findEnabled(activeIndex + step, step)
    if (next !== -1) setActiveIndex(next)
  }

  /** Type-to-jump: matches labels starting with the typed text, cycling on repeats. */
  const matchTypeahead = (char: string) => {
    const state = typeahead.current
    window.clearTimeout(state.timer)
    state.timer = window.setTimeout(() => (state.query = ''), TYPEAHEAD_RESET_MS)
    state.query += char.toLowerCase()

    const from = isOpen ? activeIndex : selectedIndex
    const offset = state.query.length === 1 ? 1 : 0
    for (let step = 0; step < options.length; step++) {
      const index = (from + offset + step + options.length) % options.length
      const option = options[index]
      if (!option.disabled && option.label.toLowerCase().startsWith(state.query)) return index
    }
    return -1
  }

  const isTypeaheadKey = (event: KeyboardEvent) =>
    event.key.length === 1 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    (event.key !== ' ' || typeahead.current.query !== '')

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key } = event

    if (isTypeaheadKey(event)) {
      event.preventDefault()
      const match = matchTypeahead(key)
      if (match === -1) return
      if (isOpen) setActiveIndex(match)
      else openList(match)
      return
    }

    if (!isOpen) {
      if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Enter' || key === ' ') {
        event.preventDefault()
        openList()
      } else if (key === 'Home' || key === 'End') {
        event.preventDefault()
        openList(key === 'Home' ? findEnabled(0, 1) : findEnabled(options.length - 1, -1))
      }
      return
    }

    switch (key) {
      case 'ArrowDown':
        event.preventDefault()
        moveActive(1)
        break
      case 'ArrowUp':
        event.preventDefault()
        if (event.altKey) selectOption(activeIndex)
        else moveActive(-1)
        break
      case 'Home':
        event.preventDefault()
        setActiveIndex(findEnabled(0, 1))
        break
      case 'End':
        event.preventDefault()
        setActiveIndex(findEnabled(options.length - 1, -1))
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        selectOption(activeIndex)
        break
      case 'Escape':
        event.preventDefault()
        closeList()
        break
      case 'Tab':
        selectOption(activeIndex)
        break
    }
  }

  const SelectedIcon = selectedOption?.icon

  return (
    <div className={clsx(styles.field, className)}>
      {label && (
        <Label htmlFor={triggerId} color="default">
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
              *
            </span>
          )}
        </Label>
      )}
      <div ref={controlRef} className={styles.control}>
        <button
          ref={ref}
          id={triggerId}
          type="button"
          role="combobox"
          className={styles.trigger}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onClick={() => (isOpen ? closeList() : openList())}
          onKeyDown={handleKeyDown}
          onBlur={closeList}
        >
          {SelectedIcon && <SelectedIcon className={styles.optionIcon} size={16} />}
          <span className={clsx(styles.value, !selectedOption && styles.placeholder)}>
            {selectedOption?.label ?? placeholder ?? ' '}
          </span>
          <ChevronDown className={clsx(styles.chevron, isOpen && styles.chevronOpen)} size={16} />
        </button>

        {isOpen && (
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-label={label ?? ariaLabel}
            // Manual: opening and closing stay in this component's hands (blur, Escape, select).
            popover={SUPPORTS_POPOVER ? 'manual' : undefined}
            className={clsx(styles.list, placement === 'top' && styles.listTop)}
            // Keep focus on the trigger so clicking an option doesn't blur and close first.
            onMouseDown={(event) => event.preventDefault()}
          >
            {options.map((option, index) => {
              const isSelected = index === selectedIndex
              const OptionIcon = option.icon
              return (
                <li
                  key={option.value}
                  id={optionId(index)}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled || undefined}
                  className={clsx(
                    styles.option,
                    index === activeIndex && styles.optionActive,
                    isSelected && styles.optionSelected,
                    option.disabled && styles.optionDisabled,
                  )}
                  onClick={() => !option.disabled && selectOption(index)}
                  onMouseMove={() => {
                    if (index !== activeIndex && !option.disabled) setActiveIndex(index)
                  }}
                >
                  {OptionIcon && <OptionIcon className={styles.optionIcon} size={16} />}
                  <span className={styles.optionLabel}>{option.label}</span>
                </li>
              )
            })}
          </ul>
        )}
      </div>
      {name && <input type="hidden" name={name} value={selectedValue} />}
      {helperText && (
        <HelperText id={helperTextId} color="muted">
          {helperText}
        </HelperText>
      )}
      {error && (
        <HelperText id={errorId} color="danger" role="alert">
          {error}
        </HelperText>
      )}
    </div>
  )
}

export default memo(Dropdown)
