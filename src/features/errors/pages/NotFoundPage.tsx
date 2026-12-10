/**
 * Shown for any URL that matches no route (root notFoundComponent).
 *
 */

import { useNavigate } from '@tanstack/react-router'
import { SearchX } from 'lucide-react'
import Button from '@/components/Button'
import EmptyState from '@/components/EmptyState'
import styles from './ErrorPages.module.scss'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <main className={styles.page}>
      <EmptyState
        icon={SearchX}
        title="Page not found"
        description="The page you are looking for doesn't exist or has moved."
        action={<Button onClick={() => navigate({ to: '/' })}>Go to home</Button>}
      />
    </main>
  )
}
