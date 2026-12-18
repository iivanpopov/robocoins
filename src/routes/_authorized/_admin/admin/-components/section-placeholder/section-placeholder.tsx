import HammerBoldIcon from '~icons/ph/hammer-bold'

import { cn } from '#/lib/cn'

import styles from './section-placeholder.module.css'

export interface SectionPlaceholderProps {
  title: string
  description: string
  className?: string
}

export const SectionPlaceholder = ({ className, title, description }: SectionPlaceholderProps) => {
  return (
    <section className={cn(styles.page, className)}>
      <HammerBoldIcon />
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
    </section>
  )
}
