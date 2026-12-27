import { useTranslate } from "@kanjou/react"

import XBoldIcon from "~icons/solar/close-bold"
import InfoBoldIcon from "~icons/solar/info-circle-bold"

import styles from "./reward-action-notice.module.css"

export interface RewardActionNoticeProps {
  title: string
  description: string
  onDismiss?: () => void
}

export const RewardActionNotice = ({ title, description, onDismiss }: RewardActionNoticeProps) => {
  const t = useTranslate()

  return (
    <section className={styles.notice} role="status">
      <InfoBoldIcon />
      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
      </div>
      {!!onDismiss && (
        <button
          type="button"
          className={styles.close}
          aria-label={t("action.close")}
          onClick={onDismiss}
        >
          <XBoldIcon />
        </button>
      )}
    </section>
  )
}
