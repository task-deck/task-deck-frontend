/**
 * Layout for signed-out pages: a dark brand / hero panel beside the page content.
 * Stacked on small screens (compact hero on top), side by side from lg.
 *
 */

import { Outlet } from '@tanstack/react-router'
import { Activity } from 'lucide-react'
import { Fragment } from 'react'
import { BodyLarge, Display, Heading2, MonoLabel, MonoSmall, MonoXs } from '@/components/Typography'
import { brand, publicLayoutStrings as strings } from '@/constants/strings'
import styles from './PublicLayout.module.scss'

export default function PublicLayout() {
  return (
    <div className={styles.layout}>
      <aside className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.brand}>
            <span className={styles.brandMark}>
              <Activity size={22} aria-hidden="true" />
            </span>
            <div className={styles.brandText}>
              <Heading2 as="span">{brand.name}</Heading2>
              <MonoLabel className={styles.brandTag}>{brand.tagline}</MonoLabel>
            </div>
          </div>

          <Display as="p" className={styles.heroTitle}>
            {strings.heroTitleLines.map((line, index) => (
              <Fragment key={line}>
                {index > 0 && <br />}
                {line}
              </Fragment>
            ))}
          </Display>
          <BodyLarge className={styles.heroBody}>{strings.heroBody}</BodyLarge>

          {/* Sample data, so hidden from assistive tech */}
          <div className={styles.preview} aria-hidden="true">
            <div className={styles.previewHeader}>
              <span className={styles.dots}>
                <span />
                <span />
                <span />
              </span>
              <MonoXs>{strings.previewTitle}</MonoXs>
            </div>
            <ul className={styles.previewList}>
              {strings.runPreview.map((run) => (
                <li key={run.id} className={styles.previewRow} data-status={run.status}>
                  <MonoSmall className={styles.previewId}>{run.id}</MonoSmall>
                  <span className={styles.previewName}>{run.name}</span>
                  <MonoXs className={styles.pill}>{strings.statusLabels[run.status]}</MonoXs>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <main className={styles.panel}>
        <div className={styles.panelContent}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
