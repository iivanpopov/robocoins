import { useTranslate } from "@kanjou/react"

import StarCircleBoldDuotoneIcon from "~icons/solar/star-circle-bold-duotone"

import { formatSignedAmount } from "#/routes/-lib/format-signed-amount"

import type { HistoryTransaction } from "../../lib/history-transaction"
import { ReasonIcon } from "../../../reason-icon"
import { getHistoryDateMessage } from "../../lib/history-date-message"

import styles from "./history-preview-row.module.css"

interface HistoryPreviewRowProps {
  transaction: HistoryTransaction
  date: string
  today: number
}

export const HistoryPreviewRow = ({ transaction, date, today }: HistoryPreviewRowProps) => {
  const t = useTranslate()

  const dateMessage = getHistoryDateMessage(date, today)
  const tone = transaction.isDeposit ? "reward" : "penalty"
  const reasonCounts = new Map<string, number>()
  const reasons = (transaction.reason ?? []).map((reason) => {
    const count = (reasonCounts.get(reason) ?? 0) + 1
    reasonCounts.set(reason, count)
    return { key: `${reason}-${count}`, reason }
  })

  return (
    <li
      className={styles.root}
      data-reward={(transaction.isNew && transaction.isDeposit) || undefined}
    >
      <span aria-hidden="true" className={styles.icon}>
        <ReasonIcon reason={transaction.reason?.[0]} tone={tone} />
      </span>
      <span className={styles.body}>
        <span className={styles.reason}>
          {!transaction.reason?.length && t("history.no-reason")}
          {reasons.map((item, i) => (
            <span key={item.key}>
              {i > 0 && ", "}
              {t.unsafe(`reason.${item.reason}`, { fallback: item.reason })}
            </span>
          ))}
        </span>
        <span className={styles.date}>{t.unsafe(dateMessage.key, dateMessage.values)}</span>
      </span>
      <span className={styles.amount} data-deposit={transaction.isDeposit || undefined}>
        {formatSignedAmount(transaction.signedAmount)}
        <span data-duotone className={styles.coin} aria-hidden="true">
          <StarCircleBoldDuotoneIcon />
        </span>
      </span>
    </li>
  )
}
