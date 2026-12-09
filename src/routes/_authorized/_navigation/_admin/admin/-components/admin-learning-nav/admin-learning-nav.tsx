import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import { useResolvedPathname } from '#/routes/-hooks/use-resolved-pathname'
import { getTabViewTransition } from '#/routes/-lib/get-tab-view-transition'

import styles from './admin-learning-nav.module.css'

const LEARNING_TABS = [
  { to: '/admin', label: 'groups.title' },
  { to: '/admin/courses', label: 'courses.title' },
  { to: '/admin/courses/categories', label: 'categories.title' },
] as const

export const AdminLearningNav = () => {
  const t = useTranslate()
  const pathname = useResolvedPathname()

  const isCategories = pathname.startsWith('/admin/courses/categories')
  const isCourses = pathname.startsWith('/admin/courses') && !isCategories
  const isGroups =
    !isCourses && !isCategories && (pathname === '/admin' || pathname.startsWith('/admin/groups'))

  let currentIndex = -1
  if (isGroups) currentIndex = 0
  if (isCourses) currentIndex = 1
  if (isCategories) currentIndex = 2

  return (
    <nav className={styles.nav} data-section="learning" aria-label={t('navbar.learning')}>
      <span className={styles.backdrop} aria-hidden="true" />
      {LEARNING_TABS.map((tab, index) => (
        <Link
          key={tab.to}
          to={tab.to}
          className={styles.tab}
          data-active={index === currentIndex}
          viewTransition={getTabViewTransition(currentIndex, index, 'admin-learning-nav')}
        >
          {index === currentIndex && <span className={styles.indicator} aria-hidden="true" />}
          <span className={styles.label}>{t(tab.label)}</span>
        </Link>
      ))}
    </nav>
  )
}
