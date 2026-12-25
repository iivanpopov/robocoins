import type { ReactNode } from "react"
import { useTranslate } from "@kanjou/react"
import { useState } from "react"

import ArrowCounterClockwiseBoldIcon from "~icons/ph/arrow-counter-clockwise-bold"

import { Button, Loader } from "#/components/ui"
import { InlineError } from "#/routes/-components/inline-error"
import { Page } from "#/routes/-components/page"
import { formatSignedAmount } from "#/routes/-lib/format-signed-amount"

import { useRewardHistory } from "../../hooks/use-reward-history"
import { isTransactionCancellable } from "../../lib/is-transaction-cancellable"

import styles from "./reward-history.module.css"

interface RewardHistoryProps {
  studentId: number
  studentName?: string
  backLink: ReactNode
  isCancelling?: boolean
  onCancel?: (transactionId: number) => void
}

export const RewardHistory = (props: RewardHistoryProps) => {
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null)
  const history = useRewardHistory(props.studentId, sentinel)
  const t = useTranslate()

  return (
    <Page.Root aria-label={t("history.title")}>
      <Page.Header align="end" position="center">
        {props.backLink}
        <Page.Heading>
          <Page.Title>{t("history.title")}</Page.Title>
          {!!props.studentName && <Page.Description>{props.studentName}</Page.Description>}
        </Page.Heading>
      </Page.Header>
      {history.query.isPending && (
        <div role="status" aria-label={t("history.loading")}>
          <Loader />
        </div>
      )}
      {history.query.isError && (
        <InlineError onRetry={history.handleRetry} isRetrying={history.query.isFetching}>
          {t("history.error")}
        </InlineError>
      )}
      {history.query.isSuccess && !history.transactions.length && (
        <p role="status">{t("profile.history.empty")}</p>
      )}
      <ol className={styles.list}>
        {history.transactions.map((transaction) => (
          <li key={transaction.id} className={styles.transaction}>
            <time dateTime={transaction.created_at} className={styles.date}>
              {t("history.date", { date: new Date(transaction.created_at) })}
            </time>
            <strong
              className={styles.amount}
              data-operation={transaction.operation}
              data-cancelled={!!transaction.cancelled_at || undefined}
            >
              {transaction.operation === "deposit" && formatSignedAmount(transaction.amount)}
              {transaction.operation !== "deposit" && formatSignedAmount(-transaction.amount)}
            </strong>
            <ul className={styles.reasons}>
              {(transaction.reason ?? []).map((reason, i, list) => {
                let occurrence = 0
                for (let j = 0; j < i; j += 1) {
                  if (list[j] === reason) occurrence += 1
                }
                return (
                  <li key={`${reason}-${occurrence}`}>
                    {t.unsafe(`reason.${reason}`, { fallback: reason })}
                  </li>
                )
              })}
              {!transaction.reason?.length && <li>{t("history.no-reason")}</li>}
            </ul>
            {!!transaction.cancelled_at && (
              <span className={styles.status}>{t("history.cancelled")}</span>
            )}
            {!!props.onCancel && isTransactionCancellable(transaction, true) && (
              <Button
                variant="ghost"
                className={styles.cancel}
                disabled={props.isCancelling}
                aria-label={t("award.cancel.confirm.trigger", { amount: transaction.amount })}
                onClick={() => props.onCancel?.(transaction.id)}
              >
                <ArrowCounterClockwiseBoldIcon />
                {t("action.cancel")}
              </Button>
            )}
          </li>
        ))}
      </ol>
      <div ref={setSentinel} aria-hidden="true" />
      {history.query.isFetchingNextPage && (
        <div role="status" aria-label={t("history.loading")}>
          <Loader />
        </div>
      )}
      {history.query.hasNextPage && !history.query.isError && (
        <Button
          onClick={history.handleLoadMore}
          disabled={history.query.isFetching}
          aria-busy={history.query.isFetchingNextPage}
        >
          {t("history.load-more")}
        </Button>
      )}
      {history.query.isSuccess && !history.query.hasNextPage && !!history.transactions.length && (
        <p className={styles.status} role="status">
          {t("history.end")}
        </p>
      )}
    </Page.Root>
  )
}
