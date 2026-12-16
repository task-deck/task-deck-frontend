/**
 * Layout for signed-out pages: a dark brand / hero panel beside the page content.
 * Stacked on small screens (compact hero on top), side by side from lg.
 *
 * The hero comes from the deepest matched route's `staticData.publicHero`
 * (e.g. the accept-invitation page), else the sign-in hero.
 *
 */

import { Outlet, useMatches } from '@tanstack/react-router'
import { Activity } from 'lucide-react'
import { Fragment } from 'react'
import { BodyLarge, Display, Heading2, MonoLabel, MonoSmall, MonoXs } from '@/components/Typography'
import { brand, signInHero, type PublicHero } from '@/constants/strings'
import styles from './PublicLayout.module.scss'

/** The hero of the deepest route that sets one. */
const selectHero = (matches: { staticData: { publicHero?: PublicHero } }[]) =>
  matches.findLast((match) => match.staticData.publicHero)?.staticData.publicHero

export default function PublicLayout() {
  const hero = useMatches({ select: selectHero }) ?? signInHero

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
            {hero.titleLines.map((line, index) => (
              <Fragment key={line}>
                {index > 0 && <br />}
                {line}
              </Fragment>
            ))}
          </Display>
          <BodyLarge className={styles.heroBody}>{hero.body}</BodyLarge>

          {/* Sample data, so hidden from assistive tech */}
          <div className={styles.preview} aria-hidden="true">
            <div className={styles.previewHeader}>
              <span className={styles.dots}>
                <span />
                <span />
                <span />
              </span>
              <MonoXs>{hero.previewTitle}</MonoXs>
            </div>
            <ul className={styles.previewList}>
              {hero.previewRows.map((row) => (
                <li
                  key={row.id}
                  className={styles.previewRow}
                  data-tone={row.tone}
                  data-highlight={row.highlight || undefined}
                >
                  <MonoSmall className={styles.previewId}>{row.id}</MonoSmall>
                  <span className={styles.previewName}>{row.name}</span>
                  <MonoXs className={styles.pill}>{row.status}</MonoXs>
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
