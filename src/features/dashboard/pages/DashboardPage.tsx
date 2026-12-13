/**
 * Landing page after sign-in.
 *
 */

import { LayoutDashboard } from 'lucide-react'
import EmptyState from '@/components/EmptyState'
import { useAuthStore } from '@/store/auth'
import styles from './DashboardPage.module.scss'

export default function DashboardPage() {
  const userName = useAuthStore((state) => state.user?.displayName)

  return (
    <section className={styles.page}>
      <div className={styles.card}>
        <EmptyState
          icon={LayoutDashboard}
          title={`Welcome, ${userName}`}
          description="Your automations and runs will show up here."
        />
      </div>
    </section>
  )
}
