import { cn } from '#/utils/cn'

import styles from './section-placeholder.module.css'

export interface SectionPlaceholderProps {
  title: string
  description: string
  className?: string
}

export const SectionPlaceholder = ({ title, description, className }: SectionPlaceholderProps) => {
  return (
    <section className={cn(styles.page, className)}>
      <span aria-hidden="true" className="i-ph:hammer-bold" />
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
    </section>
  )
}
