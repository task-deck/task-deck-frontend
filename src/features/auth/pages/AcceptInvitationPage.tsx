/**
 * Accept-invitation page, opened from the invitation email's link
 * (/accept-invitation?token=...). The invited user chooses a password, which
 * activates their account; they then sign in. Signed-out page: no app shell,
 * and the only way on is Sign in.
 *
 * Two views:
 * - form: password + confirm, checked here (rules, match) before any request.
 *   On success a "Password updated" toast is raised and /login replaces this
 *   page in history, so Back doesn't return to a used link.
 * - invalid: no token, or the API rejected it (expired, used, deactivated user).
 *
 */

import { getRouteApi, Link, useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { ApiError } from '@/api/client'
import Button from '@/components/Button'
import InputField from '@/components/InputField'
import { BodySmall, Heading1, Lead, MonoLabel } from '@/components/Typography'
import {
  acceptInvitationStrings as strings,
  PASSWORD_MIN_LENGTH,
  workspace,
} from '@/constants/strings'
import { toast } from '@/store/toast'
import { acceptInvitation } from '../api/authApi'
import PasswordRequirements from '../components/PasswordRequirements'
import { meetsPasswordRules } from '../passwordRules'
import styles from './AcceptInvitationPage.module.scss'

const routeApi = getRouteApi('/_public/accept-invitation')

type View = 'form' | 'invalid'

/** Responses that mean the link itself is no good (expired, used, unknown, user deactivated). */
const INVALID_LINK_STATUSES = new Set([400, 401, 403, 404, 410])

/** Moves focus to the heading when the view changes, so screen readers announce it. */
const focusHeading = (element: HTMLElement | null) => element?.focus()

const getPasswordError = (password: string) =>
  meetsPasswordRules(password) ? undefined : strings.errors.weakPassword

export default function AcceptInvitationPage() {
  const { token } = routeApi.useSearch()
  const navigate = useNavigate()
  const [view, setView] = useState<View>(token ? 'form' : 'invalid')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  /** Shared by both fields' eyes: either one shows / hides both, so the user can compare them. */
  const [passwordVisible, setPasswordVisible] = useState(false)
  /** Field errors show only after the first submit, then update as the user types. */
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverPasswordError, setServerPasswordError] = useState<string>()
  const [formError, setFormError] = useState<string | null>(null)

  const passwordError = submitted ? (serverPasswordError ?? getPasswordError(password)) : undefined
  const confirmError = submitted && confirm !== password ? strings.errors.mismatch : undefined

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting || !token) return
    setSubmitted(true)
    setFormError(null)
    if (getPasswordError(password) || confirm !== password) return

    setIsSubmitting(true)
    try {
      await acceptInvitation({ token, password })
    } catch (error) {
      if (error instanceof ApiError && error.status === 422 && error.fieldErrors.password) {
        setServerPasswordError(error.fieldErrors.password)
      } else if (
        error instanceof ApiError &&
        (INVALID_LINK_STATUSES.has(error.status) ||
          (error.status === 422 && error.fieldErrors.token))
      ) {
        setView('invalid')
      } else {
        setFormError(error instanceof ApiError ? strings.errors.generic : strings.errors.network)
      }
      setIsSubmitting(false)
      return
    }
    // The token is used up: leave the button loading (no second submit) while
    // /login replaces this page. The Toaster lives in RootLayout, so the toast
    // survives the navigation.
    toast.success(strings.activated.title, strings.activated.message)
    void navigate({ to: '/login', replace: true })
  }

  const goToSignIn = () => navigate({ to: '/login', replace: true })

  const header = (title: string, lead: string, focus: boolean) => (
    <div className={styles.header}>
      <MonoLabel color="secondary">{workspace.name}</MonoLabel>
      <Heading1
        className={styles.title}
        tabIndex={focus ? -1 : undefined}
        ref={focus ? focusHeading : undefined}
      >
        {title}
      </Heading1>
      <Lead color="secondary">{lead}</Lead>
    </div>
  )

  if (view === 'invalid') {
    return (
      <div className={styles.form}>
        {header(strings.invalidLink.title, strings.invalidLink.lead, true)}
        <Button fullWidth onClick={goToSignIn}>
          {strings.signIn}
        </Button>
      </div>
    )
  }

  return (
    <>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {header(strings.title, strings.lead, false)}
        {/* Field and its live checklist sit closer together than the form's gap. */}
        <div className={styles.passwordGroup}>
          <InputField
            label={strings.passwordLabel}
            required
            type="password"
            passwordVisible={passwordVisible}
            onPasswordVisibleChange={setPasswordVisible}
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            placeholder={strings.passwordPlaceholder}
            value={password}
            error={passwordError}
            onChange={(event) => {
              setPassword(event.target.value)
              setServerPasswordError(undefined)
            }}
          />
          <PasswordRequirements password={password} />
        </div>
        <InputField
          label={strings.confirmLabel}
          required
          type="password"
          passwordVisible={passwordVisible}
          onPasswordVisibleChange={setPasswordVisible}
          autoComplete="new-password"
          value={confirm}
          error={confirmError}
          onChange={(event) => setConfirm(event.target.value)}
        />
        {formError && (
          <BodySmall role="alert" color="danger">
            {formError}
          </BodySmall>
        )}
        {/* Always enabled, as in the design: empty or invalid fields are reported on submit. */}
        <Button type="submit" fullWidth loading={isSubmitting}>
          {strings.submit}
        </Button>
      </form>
      <Lead color="secondary" className={styles.footer}>
        {strings.alreadyActivated}{' '}
        <Link to="/login" replace className={styles.link}>
          {strings.signIn}
        </Link>
      </Lead>
    </>
  )
}
