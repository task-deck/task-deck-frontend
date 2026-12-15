/**
 * "Invite user" dialog: name, email and role (all required). Validates name and
 * email, sends the invitation, then closes and raises an "Invitation sent" toast.
 * A duplicate email or other API error shows under the form and keeps it open.
 *
 * The fields are uncontrolled and live inside the Modal, which mounts its
 * content only while open, so every opening starts with an empty form.
 *
 */

import { useId, useState, type FormEvent } from 'react'
import { ApiError } from '@/api/client'
import Button from '@/components/Button'
import Dropdown from '@/components/Dropdown'
import InputField from '@/components/InputField'
import Modal from '@/components/Modal'
import { HelperText } from '@/components/Typography'
import { usersStrings as strings } from '@/constants/strings'
import { toast } from '@/store/toast'
import { inviteUser } from '../api/usersApi'
import { useRoleOptions } from '../hooks/useRoleOptions'
import type { WorkspaceUser } from '../types'
import styles from './InviteUserModal.module.scss'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface InviteUserModalProps {
  open: boolean
  onClose: () => void
  onInvited: (user: WorkspaceUser) => void
}

interface FormErrors {
  name?: string
  email?: string
  form?: string
}

const validate = (name: string, email: string): FormErrors => {
  const errors: FormErrors = {}
  if (!name) errors.name = strings.invite.errors.nameRequired
  if (!email) errors.email = strings.invite.errors.emailRequired
  else if (!EMAIL_PATTERN.test(email)) errors.email = strings.invite.errors.emailInvalid
  return errors
}

/**
 * Where an API error shows: 409 (email already registered) and 422 issues on
 * `email` / `display_name` go under their field; anything else (403, network,
 * other 422 issues) under the form.
 */
const toFormErrors = (error: unknown): FormErrors => {
  if (!(error instanceof ApiError)) return { form: strings.invite.errors.generic }
  if (error.status === 409) return { email: error.message }
  const { email, display_name: name, ...others } = error.fieldErrors
  if (email || name) return { email, name, form: Object.values(others)[0] }
  return { form: error.message || strings.invite.errors.generic }
}

export default function InviteUserModal({ open, onClose, onInvited }: InviteUserModalProps) {
  const formId = useId()
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  // Roles come from GET /users/roles (cached; usually loaded before the dialog opens).
  const { roles, status: rolesStatus, error: rolesError, retry: retryRoles } = useRoleOptions()
  const [role, setRole] = useState('')
  // Default to the first role the API lists (its display order), until the user picks one.
  const selectedRole = roles.some((option) => option.value === role)
    ? role
    : (roles[0]?.value ?? '')
  const rolesReady = rolesStatus === 'ready' && selectedRole !== ''

  const reset = () => {
    setErrors({})
    setRole('')
  }

  const handleClose = () => {
    if (submitting) return
    reset()
    onClose()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email') ?? '').trim()
    const name = String(data.get('name') ?? '').trim()

    const fieldErrors = validate(name, email)
    if (!rolesReady) return
    if (fieldErrors.name || fieldErrors.email) {
      setErrors(fieldErrors)
      // Focus the first field with a problem.
      const firstInvalid = fieldErrors.name ? 'name' : 'email'
      form.querySelector<HTMLInputElement>(`input[name="${firstInvalid}"]`)?.focus()
      return
    }

    setErrors({})
    setSubmitting(true)
    try {
      const user = await inviteUser({ email, name, role: selectedRole })
      setSubmitting(false)
      reset()
      onInvited(user)
      onClose()
      toast.success(strings.toasts.invited, strings.toasts.invitedMessage(user.email))
    } catch (error) {
      setSubmitting(false)
      setErrors(toFormErrors(error))
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={strings.invite.title}
      closeOnBackdrop={!submitting}
      footer={
        <>
          <Button variant="secondary" disabled={submitting} onClick={handleClose}>
            {strings.invite.cancel}
          </Button>
          <Button type="submit" form={formId} loading={submitting} disabled={!rolesReady}>
            {strings.invite.submit}
          </Button>
        </>
      }
    >
      <form id={formId} className={styles.form} noValidate onSubmit={handleSubmit}>
        <InputField
          name="name"
          label={strings.invite.nameLabel}
          placeholder={strings.invite.namePlaceholder}
          autoComplete="name"
          required
          disabled={submitting}
          error={errors.name}
          data-autofocus
        />
        <InputField
          name="email"
          type="email"
          label={strings.invite.emailLabel}
          placeholder={strings.invite.emailPlaceholder}
          autoComplete="email"
          inputMode="email"
          required
          disabled={submitting}
          error={errors.email}
        />
        <div className={styles.role}>
          <Dropdown
            name="role"
            label={strings.invite.roleLabel}
            options={roles}
            value={selectedRole}
            onChange={setRole}
            placeholder={rolesStatus === 'error' ? undefined : strings.invite.rolesLoading}
            required
            disabled={submitting || !rolesReady}
            helperText={rolesStatus === 'error' ? undefined : strings.invite.roleHint}
            error={rolesStatus === 'error' ? rolesError : undefined}
          />
          {rolesStatus === 'error' && (
            <Button variant="ghost" className={styles.retry} onClick={retryRoles}>
              {strings.invite.rolesRetry}
            </Button>
          )}
        </div>
        {errors.form && (
          <HelperText color="danger" role="alert" className={styles.formError}>
            {errors.form}
          </HelperText>
        )}
      </form>
    </Modal>
  )
}
