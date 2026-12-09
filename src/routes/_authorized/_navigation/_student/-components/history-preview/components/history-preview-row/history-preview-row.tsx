import { useTranslate } from '@kanjou/react'

import { cn } from '#/lib/cn'
import { formatSignedAmount } from '#/routes/-lib/format-signed-amount'

import { ReasonIcon } from '../../../reason-icon'
import { getHistoryDateMessage } from '../../lib/history-date-message'
import { type HistoryTransaction } from '../../lib/history-transaction'

import styles from './history-preview-row.module.css'

interface HistoryPreviewRowProps {
  transaction: HistoryTransaction
  date: string
  today: number
}

export const HistoryPreviewRow = ({ transaction, date, today }: HistoryPreviewRowProps) => {
  const t = useTranslate()

  const dateMessage = getHistoryDateMessage(date, today)
  const tone = transaction.isDeposit ? 'reward' : 'penalty'

  return (
    <li
      className={styles.root}
      data-reward={(transaction.isNew && transaction.isDeposit) || undefined}
    >
      <span aria-hidden="true" className={styles.icon} data-tone={tone}>
        <ReasonIcon reason={transaction.reason?.[0]} />
      </span>
      <span className={styles.body}>
        <span className={styles.reason}>
          {!transaction.reason?.length && t('history.no-reason')}
          {(transaction.reason ?? []).map((reason, i) => (
            <span key={`${reason}-${i}`}>
              {i > 0 && ', '}
              {t.unsafe(`reason.${reason}`, { fallback: reason })}
            </span>
          ))}
        </span>
        <span className={styles.date}>{t.unsafe(dateMessage.key, dateMessage.values)}</span>
      </span>
      <span className={styles.amount} data-deposit={transaction.isDeposit || undefined}>
        {formatSignedAmount(transaction.signedAmount)}
        <span aria-hidden="true" className={cn('i-ph:coin-bold', styles.coin)} />
      </span>
    </li>
  )
}
