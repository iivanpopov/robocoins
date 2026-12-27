import { useTranslate } from "@kanjou/react"
import { Loader, SectionHeader } from "@robocoins/ui"

import CaretRightBoldIcon from "~icons/solar/alt-arrow-right-linear"

import { InlineError } from "#/routes/-components/inline-error"

import { TransactionItem } from "./components/transaction-item"
import { useRecentTransactions } from "./hooks/use-recent-transactions"

import styles from "./recent-transactions.module.css"

interface RecentTransactionsProps {
  studentId: number
  studentName: string
  groupId: number | null
  isEnabled: boolean
  onViewAll: () => void
}

export const RecentTransactions = (props: RecentTransactionsProps) => {
  const t = useTranslate()

  const { state, queries, mutations, functions } = useRecentTransactions(props)

  return (
    <div className={styles.historySection}>
      <SectionHeader.Root render={<div />}>
        <SectionHeader.Title render={<span />} size="sm">
          {t("award.history.title")}
        </SectionHeader.Title>
        <SectionHeader.Action>
          <button
            type="button"
            className={styles.historyAll}
            onClick={props.onViewAll}
            aria-label={t("history.title")}
          >
            {t("award.history.all")}
            <CaretRightBoldIcon />
          </button>
        </SectionHeader.Action>
      </SectionHeader.Root>
      {queries.transactionsQuery.isPending && (
        <Loader className={styles.loader} label={t("history.loading")} />
      )}
      {queries.transactionsQuery.isError && (
        <InlineError
          onRetry={functions.handleRetry}
          isRetrying={queries.transactionsQuery.isFetching}
        >
          {t("group.error")}
        </InlineError>
      )}
      {!queries.transactionsQuery.isPending &&
        !queries.transactionsQuery.isError &&
        !state.transactions.length && (
          <div className={styles.historyEmpty}>{t("award.history.empty")}</div>
        )}
      <div className={styles.historyList}>
        {state.transactions.map((transaction) => (
          <TransactionItem
            key={`${transaction.student_id}:${transaction.id}:${props.isEnabled}`}
            transaction={transaction}
            isEnabled={
              props.isEnabled &&
              !mutations.cancelTransactionMutation.isPending &&
              state.exitingTransactionId === null
            }
            isExiting={state.exitingTransactionId === transaction.id}
            onCancel={functions.handleCancel}
            onExitComplete={functions.handleExitComplete}
          />
        ))}
      </div>
    </div>
  )
}
