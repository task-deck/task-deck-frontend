/**
 * Sign-in page. Posts the credentials to the auth API (which sets the session
 * cookies), stores the user and their modules, then returns the user to the
 * page the _app guard sent them from (?redirect=), or their first module.
 *
 */

import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { ApiError } from '@/api/client'
import Button from '@/components/Button'
import InputField from '@/components/InputField'
import { BodySmall, Heading1, Lead, MonoLabel } from '@/components/Typography'
import { loginStrings as strings, workspace } from '@/constants/strings'
import { getHomePath } from '@/layouts/AppShell/navItems'
import { useAuthStore } from '@/store/auth'
import { getSafeRedirect } from '@/utils/getSafeRedirect'
import { login } from '../api/authApi'
import styles from './LoginPage.module.scss'

const routeApi = getRouteApi('/_public/login')

const getErrorMessage = (error: unknown): string => {
  if (!(error instanceof ApiError)) return strings.errors.network
  if (error.status === 400 || error.status === 401) return strings.errors.invalidCredentials
  if (error.status === 429) return strings.errors.tooManyAttempts
  return strings.errors.generic
}

export default function LoginPage() {
  const { redirect } = routeApi.useSearch()
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    setError(null)

    try {
      const session = await login({ username: username.trim(), password })
      setSession(session)
      navigate({ href: getSafeRedirect(redirect, getHomePath(session.modules)), replace: true })
    } catch (caught) {
      setError(getErrorMessage(caught))
      setIsSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.header}>
        <MonoLabel color="secondary" className={styles.workspace}>
          {workspace.name}
        </MonoLabel>
        <Heading1 className={styles.title}>{strings.title}</Heading1>
        <Lead color="secondary" className={styles.lead}>
          {strings.lead}
        </Lead>
      </div>
      <InputField
        label={strings.usernameLabel}
        required
        autoComplete="username"
        placeholder={strings.usernamePlaceholder}
        value={username}
        onChange={(event) => setUsername(event.target.value)}
      />
      <InputField
        label={strings.passwordLabel}
        required
        type="password"
        autoComplete="current-password"
        placeholder={strings.passwordPlaceholder}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {error && (
        <BodySmall role="alert" color="danger">
          {error}
        </BodySmall>
      )}
      <Button
        type="submit"
        fullWidth
        className={styles.submit}
        loading={isSubmitting}
        disabled={!username.trim() || !password}
      >
        {strings.submit}
      </Button>
    </form>
  )
}
