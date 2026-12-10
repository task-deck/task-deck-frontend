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
import { memo, useId, useState, type ComponentPropsWithRef } from 'react'
import { HelperText, Label } from '@/components/Typography'
import { inputFieldStrings as strings } from '@/constants/strings'
import styles from './InputField.module.scss'

/**
 * Define the props available for the InputField component.
 * type="password" adds a Show / Hide password toggle below the input.
 */
interface InputFieldProps extends ComponentPropsWithRef<'input'> {
  label: string
  helperText?: string
  error?: string
}

function InputField({
  label,
  helperText,
  error,
  required,
  id,
  type = 'text',
  className,
  ...inputProps
}: InputFieldProps) {
  const generatedId = useId()
  const [showPassword, setShowPassword] = useState(false)
  const inputId = id ?? generatedId
  const helperTextId = `${inputId}-helper-text`
  const errorId = `${inputId}-error`
  const describedBy = clsx({ [helperTextId]: helperText, [errorId]: error }) || undefined
  const isPassword = type === 'password'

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
      <input
        id={inputId}
        type={isPassword && showPassword ? 'text' : type}
        className={styles.input}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...inputProps}
      />
      {isPassword && (
        <button
          type="button"
          className={styles.toggle}
          aria-controls={inputId}
          disabled={inputProps.disabled}
          onClick={() => setShowPassword((shown) => !shown)}
        >
          {showPassword ? strings.hidePassword : strings.showPassword}
        </button>
      )}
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
