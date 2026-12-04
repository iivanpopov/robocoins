import type { ReactNode } from 'react'

import { cn } from '#/lib/cn'

import styles from './group-result-panel.module.css'

export interface GroupResultPanelDetail {
  label: string
  value: ReactNode
}

export interface GroupResultPanelProps {
  tone: 'success' | 'local'
  title: string
  description: string
  details?: GroupResultPanelDetail[]
  children?: ReactNode
  className?: string
}

export const GroupResultPanel = (props: GroupResultPanelProps) => {
  return (
    <section className={cn(styles.panel, props.className)} data-tone={props.tone}>
      <span
        aria-hidden="true"
        className={cn(
          styles.icon,
          props.tone === 'success' && 'i-ph:check-circle-bold',
          props.tone === 'local' && 'i-ph:info-bold',
        )}
      />
      <h2 className={styles.title}>{props.title}</h2>
      <p className={styles.description}>{props.description}</p>
      {props.details != null && !!props.details.length && (
        <dl className={styles.details}>
          {props.details.map((detail) => (
            <div key={detail.label} className={styles.detail}>
              <dt className={styles.label}>{detail.label}</dt>
              <dd className={styles.value}>{detail.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {!!props.children && <div className={styles.actions}>{props.children}</div>}
    </section>
  )
}
