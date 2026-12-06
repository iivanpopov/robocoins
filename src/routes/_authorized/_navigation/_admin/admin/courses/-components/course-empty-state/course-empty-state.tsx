import type { ReactNode } from 'react'

import { cn } from '#/lib/cn'

import styles from './course-empty-state.module.css'

export interface CourseEmptyStateProps {
  icon: string
  title: string
  description?: string
  children?: ReactNode
  className?: string
}

export const CourseEmptyState = ({
  className,
  icon,
  title,
  description,
  children,
}: CourseEmptyStateProps) => {
  return (
    <div className={cn(styles.empty, className)}>
      <span aria-hidden="true" className={cn(icon, styles.icon)} />
      <h2 className={styles.title}>{title}</h2>
      {!!description && <p className={styles.description}>{description}</p>}
      {!!children && <div className={styles.actions}>{children}</div>}
    </div>
  )
}
