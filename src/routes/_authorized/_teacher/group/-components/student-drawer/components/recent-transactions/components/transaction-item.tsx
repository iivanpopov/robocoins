import { useTranslate } from '@kanjou/react'
import { AnimationEvent, useEffect, useRef } from 'react'

import { BalanceTransactionResponse } from '#/api/types'
import { formatSignedAmount } from '#/routes/-utils'
import { isTransactionCancellable } from '#/routes/_authorized/-utils'
import { cn } from '#/utils/cn'

import { useTransactionSwipe, useTransactionTime } from '../hooks'

import styles from './transaction-item.module.css'

interface TransactionItemProps {
  transaction: BalanceTransactionResponse
  enabled: boolean
  isExiting: boolean
  onCancel: (transactionId: number) => void
  onExitComplete: (transactionId: number) => void
}

export const TransactionItem = (props: TransactionItemProps) => {
  const t = useTranslate()

  const elementReference = useRef<HTMLDivElement>(null)
  const triggerReference = useRef<HTMLButtonElement>(null)
  const backReference = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<'trigger' | 'confirmation' | null>(null)
  const transactionTime = useTransactionTime(props.transaction.created_at)

  const isCancellable = isTransactionCancellable(props.transaction, true)

  const swipe = useTransactionSwipe(
    {
      enabled: props.enabled && isCancellable,
    },
    elementReference,
  )

  const isLocked = !props.transaction.cancelled_at && !isCancellable
  const isPlus = props.transaction.operation === 'deposit'
  const amountTone = isPlus ? 'positive' : 'negative'
  const cancelLabel = t('award.cancel.confirm.trigger', { amount: props.transaction.amount })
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
    if (!props.enabled || !isCancellable || !swipe.isConfirming) return

    swipe.handleCloseConfirmation()
    props.onCancel(props.transaction.id)
  }

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || !props.isExiting) return

    props.onExitComplete(props.transaction.id)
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
      data-exiting={props.isExiting || undefined}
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
              disabled={!props.enabled || !isCancellable}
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
        inert={swipe.isDragging || swipe.isConfirming || props.isExiting}
      >
        <span className={styles.amount} data-tone={amountTone}>
          {isPlus && formatSignedAmount(props.transaction.amount, true)}
          {!isPlus && formatSignedAmount(-props.transaction.amount, true)}
        </span>
        <div className={styles.details}>
          <span className={styles.reason}>
            {(props.transaction.reason ?? [])
              .map((reason) => t.unsafe(`reason.${reason}`))
              .join(', ')}
          </span>
          <time
            dateTime={props.transaction.created_at}
            title={t('history.date', { date: new Date(props.transaction.created_at) })}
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
            disabled={!props.enabled}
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
