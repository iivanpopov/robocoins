import type { AnimationEvent } from "react"
import { useTranslate } from "@kanjou/react"
import { useEffect, useRef, useState } from "react"

import ArrowCounterClockwiseBoldIcon from "~icons/ph/arrow-counter-clockwise-bold"
import LockBoldIcon from "~icons/ph/lock-bold"

import type { BalanceTransactionResponse } from "#/api/types"
import { isTransactionCancellable } from "#/routes/-features/transactions"
import { formatSignedAmount } from "#/routes/-lib/format-signed-amount"

import { useTransactionTime } from "../hooks/use-transaction-time"

import styles from "./transaction-item.module.css"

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

  const [isConfirming, setIsConfirming] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const pendingFocusRef = useRef<"trigger" | "confirmation" | null>(null)
  const transactionTime = useTransactionTime(transaction.created_at)

  const isCancellable = isTransactionCancellable(transaction, true)

  const isLocked = !transaction.cancelled_at && !isCancellable
  const isPlus = transaction.operation === "deposit"
  const amountTone = isPlus ? "positive" : "negative"
  const cancelLabel = t("award.cancel.confirm.trigger", { amount: transaction.amount })

  const handleOpenConfirmation = () => {
    if (!isEnabled || !isCancellable) return

    pendingFocusRef.current = "confirmation"
    setIsConfirming(true)
  }

  const handleCloseConfirmation = () => {
    pendingFocusRef.current = "trigger"
    setIsConfirming(false)
  }

  const handleConfirmCancel = () => {
    if (!isEnabled || !isCancellable || !isConfirming) return

    setIsConfirming(false)
    onCancel(transaction.id)
  }

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || !isExiting) return

    onExitComplete(transaction.id)
  }

  useEffect(() => {
    if (isConfirming && pendingFocusRef.current === "confirmation") {
      backRef.current?.focus({ preventScroll: true })
    }
    if (!isConfirming && pendingFocusRef.current === "trigger") {
      triggerRef.current?.focus({ preventScroll: true })
    }
    pendingFocusRef.current = null
  }, [isConfirming])

  return (
    <div
      className={styles.root}
      data-confirming={isConfirming || undefined}
      data-exiting={isExiting || undefined}
      onAnimationEnd={handleAnimationEnd}
    >
      {isConfirming && (
        <div className={styles.confirmation}>
          <button
            type="button"
            ref={backRef}
            className={styles.action}
            data-variant="dismiss"
            onClick={handleCloseConfirmation}
          >
            {t("award.cancel.confirm.keep")}
          </button>
          <button
            type="button"
            className={styles.action}
            data-variant="confirm"
            disabled={!isEnabled || !isCancellable}
            onClick={handleConfirmCancel}
          >
            {t("action.cancel")}
          </button>
        </div>
      )}
      <div className={styles.item} inert={isConfirming || isExiting}>
        <span className={styles.amount} data-tone={amountTone}>
          {isPlus && formatSignedAmount(transaction.amount)}
          {!isPlus && formatSignedAmount(-transaction.amount)}
        </span>
        <div className={styles.details}>
          <span className={styles.reason}>
            {(transaction.reason ?? [])
              .map((reason) => t.unsafe(`reason.${reason}`, { fallback: reason }))
              .join(", ")}
          </span>
          <time
            dateTime={transaction.created_at}
            title={t("history.date", { date: new Date(transaction.created_at) })}
            className={styles.time}
          >
            {transactionTime.label}
          </time>
        </div>
        {isLocked && (
          <span
            aria-hidden="true"
            title={t("award.cancel.locked")}
            className={styles.lockIndicator}
          >
            <LockBoldIcon className={styles.triggerIcon} />
          </span>
        )}
        {isCancellable && (
          <button
            type="button"
            className={styles.trigger}
            ref={triggerRef}
            disabled={!isEnabled}
            onClick={handleOpenConfirmation}
            aria-label={cancelLabel}
            title={cancelLabel}
          >
            <ArrowCounterClockwiseBoldIcon className={styles.triggerIcon} />
          </button>
        )}
      </div>
    </div>
  )
}
