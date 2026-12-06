import type { ReactNode } from 'react'

import { cn } from '#/lib/cn'

import styles from './student-result-panel.module.css'

export interface StudentResultDetail {
  label: string
  value: string
}

export interface StudentResultPanelProps {
  title: string
  description: string
  details?: StudentResultDetail[]
  children?: ReactNode
  className?: string
}

export const StudentResultPanel = ({
  className,
  title,
  description,
  details,
  children,
}: StudentResultPanelProps) => {
  return (
    <section className={cn(styles.panel, className)}>
      <div role="status" className={styles.summary}>
        <span aria-hidden="true" className={cn(styles.icon, 'i-ph:info-bold')} />
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{description}</p>
        {details != null && !!details.length && (
          <dl className={styles.details}>
            {details.map((detail) => (
              <div key={detail.label} className={styles.detail}>
                <dt className={styles.label}>{detail.label}</dt>
                <dd className={styles.value}>{detail.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {!!children && <div className={styles.actions}>{children}</div>}
    </section>
  )
}
