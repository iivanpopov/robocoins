import type { ReactNode } from 'react'

import type { IconComponent } from '#/types/icon-component'

import { cn } from '#/lib/cn'

import styles from './group-empty-state.module.css'

export interface GroupEmptyStateProps {
  icon: IconComponent
  title: string
  description?: string
  children?: ReactNode
  className?: string
}

export const GroupEmptyState = ({
  className,
  icon: Icon,
  title,
  description,
  children,
}: GroupEmptyStateProps) => {
  return (
    <div className={cn(styles.empty, className)}>
      <Icon className={styles.icon} />
      <h2 className={styles.title}>{title}</h2>
      {!!description && <p className={styles.description}>{description}</p>}
      {!!children && <div className={styles.actions}>{children}</div>}
    </div>
  )
}
