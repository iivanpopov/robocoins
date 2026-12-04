import { useTranslate } from '@kanjou/react'
import { type AnimationEvent, useEffect, useRef } from 'react'

import type { BalanceTransactionResponse } from '#/api/types'
import { cn } from '#/lib/cn'
import { formatSignedAmount } from '#/routes/-lib'
import { isTransactionCancellable } from '#/routes/_authorized/-lib'

import { useTransactionSwipe, useTransactionTime } from '../hooks'

import styles from './transaction-item.module.css'

interface TransactionItemProps {
  transaction: BalanceTransactionResponse
  isEnabled: boolean
  isExiting: boolean
  onCancel: (transactionId: number) => void
  onExitComplete: (transactionId: number) => void
}

export const TransactionItem = ({
  transaction,
  isEnabled,
  onCancel,
  isExiting,
  onExitComplete,
}: TransactionItemProps) => {
  const t = useTranslate()

  const elementReference = useRef<HTMLDivElement>(null)
  const triggerReference = useRef<HTMLButtonElement>(null)
  const backReference = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<'trigger' | 'confirmation' | null>(null)
  const transactionTime = useTransactionTime(transaction.created_at)

  const isCancellable = isTransactionCancellable(transaction, true)

  const swipe = useTransactionSwipe(
    {
      isEnabled: isEnabled && isCancellable,
    },
    elementReference,
  )

  const isLocked = !transaction.cancelled_at && !isCancellable
  const isPlus = transaction.operation === 'deposit'
  const amountTone = isPlus ? 'positive' : 'negative'
  const cancelLabel = t('award.cancel.confirm.trigger', { amount: transaction.amount })
  const confirmSurfaceTransform = swipe.isConfirming
    ? 'translateX(0)'
    : `translateX(calc(100% - ${swipe.offset}px))`

  const handleOpenConfirmation = () => {
    pendingFocus.current = 'confirmation'
    swipe.handleOpenConfirmation()
  }

  const handleCloseConfirmation = () => {
    pendingFocus.current = 'trigger'
    swipe.handleCloseConfirmation()
  }

  const handleConfirmCancel = () => {
    if (!isEnabled || !isCancellable || !swipe.isConfirming) return

    swipe.handleCloseConfirmation()
    onCancel(transaction.id)
  }

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || !isExiting) return

    onExitComplete(transaction.id)
  }

  useEffect(() => {
    if (swipe.isConfirming && pendingFocus.current === 'confirmation') {
      backReference.current?.focus({ preventScroll: true })
    }
    if (!swipe.isConfirming && pendingFocus.current === 'trigger') {
      triggerReference.current?.focus({ preventScroll: true })
    }
    pendingFocus.current = null
  }, [swipe.isConfirming])

  return (
    <div
      ref={elementReference}
      className={styles.root}
      data-ready={swipe.isReady || undefined}
      data-confirming={swipe.isConfirming || undefined}
      data-exiting={isExiting || undefined}
      data-base-ui-swipe-ignore="x"
      onAnimationEnd={handleAnimationEnd}
    >
      <div
        className={styles.confirmation}
        data-dragging={swipe.isDragging || undefined}
        style={{ transform: confirmSurfaceTransform }}
      >
        <span aria-hidden="true" className={styles['confirm-indicator']}>
          <span className="i-ph:arrow-counter-clockwise-bold" />
        </span>
        {swipe.isConfirming && (
          <>
            <button
              type="button"
              ref={backReference}
              className={styles.action}
              onClick={handleCloseConfirmation}
              data-confirm-action=""
            >
              {t('action.back')}
            </button>
            <button
              type="button"
              className={styles.action}
              disabled={!isEnabled || !isCancellable}
              onClick={handleConfirmCancel}
              data-confirm-action=""
            >
              {t('balance.cancel.action')}
            </button>
          </>
        )}
      </div>
      <div
        className={styles.item}
        data-dragging={swipe.isDragging || undefined}
        inert={swipe.isDragging || swipe.isConfirming || isExiting}
      >
        <span className={styles.amount} data-tone={amountTone}>
          {isPlus && formatSignedAmount(transaction.amount)}
          {!isPlus && formatSignedAmount(-transaction.amount)}
        </span>
        <div className={styles.details}>
          <span className={styles.reason}>
            {(transaction.reason ?? []).map((reason) => t.unsafe(`reason.${reason}`)).join(', ')}
          </span>
          <time
            dateTime={transaction.created_at}
            title={t('history.date', { date: new Date(transaction.created_at) })}
            className={styles.time}
          >
            {transactionTime.label}
          </time>
        </div>
        {isLocked && (
          <span
            aria-hidden="true"
            title={t('award.cancel.locked')}
            className={cn('i-ph:lock-bold', styles['lock-indicator'])}
          />
        )}
        {isCancellable && (
          <button
            type="button"
            className={styles.trigger}
            ref={triggerReference}
            disabled={!isEnabled}
            onClick={handleOpenConfirmation}
            aria-label={cancelLabel}
            data-confirm-action=""
          >
            {t('action.cancel')}
          </button>
        )}
      </div>
    </div>
  )
}
