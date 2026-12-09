import { useTranslate } from '@kanjou/react'
import { Link } from '@tanstack/react-router'

import { useResolvedPathname } from '#/routes/-hooks/use-resolved-pathname'
import { getTabViewTransition } from '#/routes/-lib/get-tab-view-transition'

import styles from '../admin-learning-nav/admin-learning-nav.module.css'

const PEOPLE_TABS = [
  { to: '/admin/people/students', label: 'students.title' },
  { to: '/admin/people/teachers', label: 'teachers.title' },
] as const

export const AdminPeopleNav = () => {
  const t = useTranslate()
  const pathname = useResolvedPathname()
  const isTeachers = pathname.startsWith('/admin/people/teachers')

  let currentIndex = 0
  if (isTeachers) currentIndex = 1

  return (
    <nav className={styles.nav} data-section="people" aria-label={t('people.title')}>
      <span className={styles.backdrop} aria-hidden="true" />
      {PEOPLE_TABS.map((tab, index) => (
        <Link
          key={tab.to}
          to={tab.to}
          className={styles.tab}
          data-active={index === currentIndex}
          viewTransition={getTabViewTransition(currentIndex, index, 'admin-people-nav')}
        >
          {index === currentIndex && <span className={styles.indicator} aria-hidden="true" />}
          <span className={styles.label}>{t(tab.label)}</span>
        </Link>
      ))}
    </nav>
  )
}
