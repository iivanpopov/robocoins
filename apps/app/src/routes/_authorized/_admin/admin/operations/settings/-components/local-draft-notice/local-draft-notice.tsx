import type { ReactNode } from "react"

import InfoBoldIcon from "~icons/solar/info-circle-bold"

import styles from "./local-draft-notice.module.css"

export interface LocalDraftNoticeProps {
  title: string
  description: string
  children?: ReactNode
}

export const LocalDraftNotice = ({ title, description, children }: LocalDraftNoticeProps) => (
  <section className={styles.notice} role="status">
    <span aria-hidden="true" className={styles.icon}>
      <InfoBoldIcon />
    </span>
    <div className={styles.copy}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
      {children}
    </div>
  </section>
)
