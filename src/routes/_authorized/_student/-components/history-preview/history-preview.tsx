import { useTranslate } from "@kanjou/react"
import { useState } from "react"

import CaretRightBoldIcon from "~icons/ph/caret-right-bold"

import { Button, Loader } from "#/components/ui"
import { getKyivDate } from "#/lib/date"
import { InlineError } from "#/routes/-components/inline-error"

import type { HistoryTransaction } from "./lib/history-transaction"
import { HistoryPreviewRow } from "./components/history-preview-row"
import { PREVIEW_LIMIT } from "./constants"

import styles from "./history-preview.module.css"

export interface HistoryGroup {
  date: string
  transactions: HistoryTransaction[]
}

export interface HistoryPreviewProps {
  groups: HistoryGroup[]
  isPending: boolean
  isError: boolean
  isFetching: boolean
  onRetry: () => void
  onViewAll: () => void
}

export const HistoryPreview = (props: HistoryPreviewProps) => {
  // oxlint-disable-next-line react/hook-use-state
  const [today] = useState(() => Date.parse(getKyivDate(Date.now())))

  const t = useTranslate()
  const items = props.groups
    .flatMap((group) =>
      group.transactions.map((transaction) => ({ transaction, date: group.date })),
    )
    .slice(0, PREVIEW_LIMIT)

  return (
    <section className={styles.root} aria-labelledby="history-preview-title">
      <div className={styles.heading}>
        <h2 id="history-preview-title" className={styles.title}>
          {t("profile.history.title")}
        </h2>
        {!!items.length && (
          <Button variant="link" className={styles.all} onClick={props.onViewAll}>
            {t("profile.history.all")}
            <CaretRightBoldIcon />
          </Button>
        )}
      </div>
      {props.isPending && (
        <div className={styles.loading} role="status" aria-label={t("history.loading")}>
          <Loader grow />
        </div>
      )}
      {props.isError && (
        <InlineError onRetry={props.onRetry} isRetrying={props.isFetching}>
          {t("group.error")}
        </InlineError>
      )}
      {!props.isPending && !props.isError && !items.length && (
        <div className={styles.empty}>
          <p className={styles.emptyText}>{t("profile.history.empty.caption")}</p>
        </div>
      )}
      {!!items.length && (
        <ul className={styles.list} role="list">
          {items.map((item) => (
            <HistoryPreviewRow
              key={item.transaction.id}
              transaction={item.transaction}
              date={item.date}
              today={today}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
