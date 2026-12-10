/**
 * Sign-in page. On success it returns the user to the page the _app guard
 * sent them from (?redirect=), or the dashboard.
 * TODO: call the real auth API; this demo accepts any username and password.
 *
 */

import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import Button from '@/components/Button'
import InputField from '@/components/InputField'
import { Heading1, Lead, MonoLabel } from '@/components/Typography'
import { loginStrings as strings, workspace } from '@/constants/strings'
import { useAuthStore } from '@/store/auth'
import { getSafeRedirect } from '@/utils/getSafeRedirect'
import styles from './LoginPage.module.scss'

const routeApi = getRouteApi('/_public/login')

export default function LoginPage() {
  const { redirect } = routeApi.useSearch()
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    login({ name: username.trim() })
    navigate({ href: getSafeRedirect(redirect), replace: true })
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
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Button
        type="submit"
        fullWidth
        className={styles.submit}
        disabled={!username.trim() || !password}
      >
        {strings.submit}
      </Button>
    </form>
  )
}
