import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import { cn } from '#/lib/cn'

import styles from './operations-links.module.css'

export const OperationsLinks = () => {
  const t = useTranslate()

  return (
    <nav className={styles.links} aria-label={t('admin.operations.links.label')}>
      <Link to="/admin/operations/practice" className={styles.link}>
        <span aria-hidden="true" className={cn('i-ph:check-circle-bold', styles.icon)} />
        <span className={styles.copy}>
          <span className={styles.title}>{t('group.practice.title')}</span>
          <span className={styles.description}>
            {t('admin.operations.links.practice-description')}
          </span>
        </span>
        <span aria-hidden="true" className="i-ph:caret-right-bold" />
      </Link>
    </nav>
  )
}
