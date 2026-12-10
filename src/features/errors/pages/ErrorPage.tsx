/**
 * Shown when a route throws while loading or rendering (root errorComponent).
 * "Try again" re-runs the route's guards and loaders.
 *
 */

import { useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { RotateCcw, TriangleAlert } from 'lucide-react'
import Button from '@/components/Button'
import EmptyState from '@/components/EmptyState'
import styles from './ErrorPages.module.scss'

export default function ErrorPage({ error }: ErrorComponentProps) {
  const router = useRouter()

  return (
    <main className={styles.page}>
      <EmptyState
        icon={TriangleAlert}
        title="Something went wrong"
        description={
          import.meta.env.DEV && error instanceof Error
            ? error.message
            : 'Please try again in a moment.'
        }
        action={
          <Button startIcon={RotateCcw} onClick={() => router.invalidate()}>
            Try again
          </Button>
        }
      />
    </main>
  )
}
