/**
 * Stand-in for sections that are not built yet, so every navigation link goes
 * somewhere. The title comes from the route's header in the AppHeader.
 *
 */

import { Construction } from 'lucide-react'
import EmptyState from '@/components/EmptyState'
import { placeholderStrings as strings } from '@/constants/strings'
import styles from './PlaceholderPage.module.scss'

export default function PlaceholderPage() {
  return (
    <section className={styles.card}>
      <EmptyState icon={Construction} title={strings.title} description={strings.description} />
    </section>
  )
}
