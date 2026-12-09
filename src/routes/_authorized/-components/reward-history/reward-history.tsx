import { useTranslate } from '@kanjou/react'
import { type ReactNode } from 'react'

import { Button, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components/inline-error'
import { Page } from '#/routes/-components/page'
import { formatSignedAmount } from '#/routes/-lib/format-signed-amount'
import { isTransactionCancellable } from '#/routes/_authorized/-lib/is-transaction-cancellable'

import { useRewardHistory } from './hooks/use-reward-history'

import styles from './reward-history.module.css'

interface RewardHistoryProps {
  studentId: number
  studentName?: string
  backLink: ReactNode
  isCancelling?: boolean
  onCancel?: (transactionId: number) => void
}

export const RewardHistory = (props: RewardHistoryProps) => {
  const { refs, state, queries, functions } = useRewardHistory(props.studentId)
  const t = useTranslate()

  return (
    <Page.Root aria-label={t('history.title')}>
      <Page.Header align="end" position="center">
        {props.backLink}
        <Page.Heading>
          <Page.Title>{t('history.title')}</Page.Title>
          {!!props.studentName && <Page.Description>{props.studentName}</Page.Description>}
        </Page.Heading>
      </Page.Header>
      {queries.history.isPending && (
        <div role="status" aria-label={t('history.loading')}>
          <Loader />
        </div>
      )}
      {queries.history.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={queries.history.isFetching}>
          {t('history.error')}
        </InlineError>
      )}
      {queries.history.isSuccess && !state.transactions.length && (
        <p role="status">{t('profile.history.empty')}</p>
      )}
      <ol className={styles.list}>
        {state.transactions.map((transaction) => (
          <li key={transaction.id} className={styles.transaction}>
            <time dateTime={transaction.created_at} className={styles.date}>
              {t('history.date', { date: new Date(transaction.created_at) })}
            </time>
            <strong
              className={styles.amount}
              data-operation={transaction.operation}
              data-cancelled={!!transaction.cancelled_at || undefined}
            >
              {transaction.operation === 'deposit' && formatSignedAmount(transaction.amount)}
              {transaction.operation !== 'deposit' && formatSignedAmount(-transaction.amount)}
            </strong>
            <ul className={styles.reasons}>
              {(transaction.reason ?? []).map((reason, i) => (
                <li key={`${reason}-${i}`}>{t.unsafe(`reason.${reason}`)}</li>
              ))}
              {!transaction.reason?.length && <li>{t('history.no-reason')}</li>}
            </ul>
            {!!transaction.cancelled_at && (
              <span className={styles.status}>{t('history.cancelled')}</span>
            )}
            {!!props.onCancel && isTransactionCancellable(transaction, true) && (
              <Button
                variant="ghost"
                className={styles.cancel}
                disabled={props.isCancelling}
                aria-label={t('award.cancel.confirm.trigger', { amount: transaction.amount })}
                onClick={() => props.onCancel?.(transaction.id)}
              >
                <span aria-hidden="true" className="i-ph:arrow-counter-clockwise-bold" />
                {t('action.cancel')}
              </Button>
            )}
          </li>
        ))}
      </ol>
      <div ref={refs.sentinel} aria-hidden="true" />
      {queries.history.isFetchingNextPage && (
        <div role="status" aria-label={t('history.loading')}>
          <Loader />
        </div>
      )}
      {queries.history.hasNextPage && !queries.history.isError && (
        <Button
          onClick={functions.handleLoadMore}
          disabled={queries.history.isFetching}
          aria-busy={queries.history.isFetchingNextPage}
        >
          {t('history.load-more')}
        </Button>
      )}
      {queries.history.isSuccess && !queries.history.hasNextPage && !!state.transactions.length && (
        <p className={styles.status} role="status">
          {t('history.end')}
        </p>
      )}
    </Page.Root>
  )
}
