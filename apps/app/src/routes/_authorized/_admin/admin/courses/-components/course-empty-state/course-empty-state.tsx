import type { ReactNode } from "react"
import { cn } from "@robocoins/ui/cn"

import type { IconComponent } from "#/types/icon-component"

import styles from "./course-empty-state.module.css"

export interface CourseEmptyStateProps {
  icon: IconComponent
  title: string
  description?: string
  children?: ReactNode
  className?: string
}

export const CourseEmptyState = ({
  className,
  icon: Icon,
  title,
  description,
  children,
}: CourseEmptyStateProps) => (
  <div className={cn(styles.empty, className)}>
    <Icon className={styles.icon} />
    <h2 className={styles.title}>{title}</h2>
    {!!description && <p className={styles.description}>{description}</p>}
    {!!children && <div className={styles.actions}>{children}</div>}
  </div>
)
