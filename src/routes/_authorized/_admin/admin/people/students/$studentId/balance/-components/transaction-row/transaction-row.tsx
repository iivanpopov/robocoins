import { useTranslate } from '@kanjou/react'

import ArrowCounterClockwiseBoldIcon from '~icons/ph/arrow-counter-clockwise-bold'

import type { BalanceTransactionResponse } from '#/api/types'

import { Button } from '#/components/ui'
import { formatSignedAmount } from '#/routes/-lib/format-signed-amount'

import styles from './transaction-row.module.css'

export interface TransactionRowProps {
  transaction: BalanceTransactionResponse
  isCancelDisabled: boolean
  onCancel: (transaction: BalanceTransactionResponse) => void
}

export const TransactionRow = ({
  transaction,
  isCancelDisabled,
  onCancel,
}: TransactionRowProps) => {
  const t = useTranslate()

  const isDeposit = transaction.operation === 'deposit'
  const operation = isDeposit ? 'deposit' : 'deduct'
  const isCancelled = !!transaction.cancelled_at
  const reasons = transaction.reason ?? []

  return (
    <li className={styles.item} data-cancelled={isCancelled || undefined}>
      <div className={styles.top}>
        <span className={styles.amount} data-operation={operation}>
          {isDeposit && formatSignedAmount(transaction.amount)}
          {!isDeposit && formatSignedAmount(-transaction.amount)}
        </span>
        <time dateTime={transaction.created_at} className={styles.date}>
          {t('history.date', { date: new Date(transaction.created_at) })}
        </time>
      </div>

      <p className={styles.reasons}>
        {!!reasons.length &&
          reasons.map((reason) => t.unsafe(`reason.${reason}`, { fallback: reason })).join(', ')}
        {!reasons.length && t('history.no-reason')}
      </p>

      <div className={styles.footer}>
        {isCancelled && <span className={styles.badge}>{t('history.cancelled')}</span>}
        {!isCancelled && (
          <Button
            variant="ghost"
            disabled={isCancelDisabled}
            aria-label={t('admin.balance.cancel.trigger', {
              amount: transaction.amount,
            })}
            onClick={() => onCancel(transaction)}
          >
            <ArrowCounterClockwiseBoldIcon />
            {t('action.cancel')}
          </Button>
        )}
      </div>
    </li>
  )
}
