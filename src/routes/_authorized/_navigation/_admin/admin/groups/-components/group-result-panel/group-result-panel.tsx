import type { ReactNode } from 'react'

import CheckCircleBoldIcon from '~icons/ph/check-circle-bold'
import InfoBoldIcon from '~icons/ph/info-bold'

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
  const Icon = props.tone === 'success' ? CheckCircleBoldIcon : InfoBoldIcon

  return (
    <section className={cn(styles.panel, props.className)} data-tone={props.tone}>
      <Icon className={styles.icon} />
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
