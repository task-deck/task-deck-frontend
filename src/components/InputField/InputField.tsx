/**
 * Labelled text input with optional required marker, helper text and error message.
 * Accepts every native <input> prop (value, onChange, type, placeholder, ref, ...).
 *
 * @example
 * ```tsx
 * import InputField from '@/components/InputField'
 *
 * export default function Profile() {
 *   return <InputField label="Display name" required defaultValue="Jordan Lee" />
 * }
 * ```
 */

import clsx from 'clsx'
import { Eye, EyeOff } from 'lucide-react'
import { memo, useId, useState, type ComponentPropsWithRef } from 'react'
import { HelperText, Label } from '@/components/Typography'
import { inputFieldStrings as strings } from '@/constants/strings'
import styles from './InputField.module.scss'

const EYE_ICON_SIZE = 18

/**
 * Define the props available for the InputField component.
 * type="password" adds an eye button inside the input that shows / hides the value.
 */
interface InputFieldProps extends ComponentPropsWithRef<'input'> {
  label: string
  helperText?: string
  error?: string
  /** For type="password": show the eye toggle. Default true; turn off for a confirm field. */
  passwordToggle?: boolean
  /**
   * Controls the toggle from outside, e.g. so one eye reveals a password and its
   * confirm field. Leave unset and the field keeps its own state.
   */
  passwordVisible?: boolean
  onPasswordVisibleChange?: (visible: boolean) => void
}

function InputField({
  label,
  helperText,
  error,
  required,
  id,
  type = 'text',
  className,
  passwordToggle = true,
  passwordVisible,
  onPasswordVisibleChange,
  ...inputProps
}: InputFieldProps) {
  const generatedId = useId()
  const [ownVisible, setOwnVisible] = useState(false)
  const showPassword = passwordVisible ?? ownVisible
  const inputId = id ?? generatedId
  const helperTextId = `${inputId}-helper-text`
  const errorId = `${inputId}-error`
  const describedBy = clsx({ [helperTextId]: helperText, [errorId]: error }) || undefined
  const isPassword = type === 'password'
  const hasToggle = isPassword && passwordToggle

  return (
    <div className={clsx(styles.field, className)}>
      <Label htmlFor={inputId} color="default">
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        )}
      </Label>
      <div className={clsx(styles.control, hasToggle && styles.hasToggle)}>
        <input
          id={inputId}
          type={hasToggle && showPassword ? 'text' : type}
          className={styles.input}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...inputProps}
        />
        {hasToggle && (
          <button
            type="button"
            className={styles.toggle}
            aria-label={showPassword ? strings.hidePassword : strings.showPassword}
            aria-controls={inputId}
            disabled={inputProps.disabled}
            onClick={() => {
              setOwnVisible(!showPassword)
              onPasswordVisibleChange?.(!showPassword)
            }}
          >
            {showPassword ? (
              <EyeOff size={EYE_ICON_SIZE} aria-hidden="true" />
            ) : (
              <Eye size={EYE_ICON_SIZE} aria-hidden="true" />
            )}
          </button>
        )}
      </div>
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

export default memo(InputField)
