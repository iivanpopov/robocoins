import { useTranslate } from '@kanjou/react'

import type { BalanceTransactionResponse } from '#/api/types'
import { Button } from '#/components/ui'
import { cn } from '#/lib/cn'
import { formatSignedAmount } from '#/routes/-lib'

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
  const isCancelled = !!transaction.cancelled_at
  const reasons = transaction.reason ?? []

  return (
    <li className={cn(styles.item, isCancelled && styles.cancelled)}>
      <div className={styles.top}>
        <span
          className={cn(styles.amount, isDeposit && styles.deposit, !isDeposit && styles.deduct)}
        >
          {isDeposit && formatSignedAmount(transaction.amount)}
          {!isDeposit && formatSignedAmount(-transaction.amount)}
        </span>
        <time dateTime={transaction.created_at} className={styles.date}>
          {t('history.date', { date: new Date(transaction.created_at) })}
        </time>
      </div>

      <p className={styles.reasons}>
        {!!reasons.length && reasons.map((reason) => t.unsafe(`reason.${reason}`)).join(', ')}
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
            <span aria-hidden="true" className="i-ph:arrow-counter-clockwise-bold" />
            {t('action.cancel')}
          </Button>
        )}
      </div>
    </li>
  )
}
