import { useTranslate } from '@kanjou/react'

import { Button, Loader } from '#/components/ui'

import styles from './operation-summary.module.css'

export interface OperationSummaryProps {
  successCount: number
  failureCount: number
  unknownCount: number
  retryableCount: number
  pendingCount: number
  hasUnresolvedUnknown: boolean
  canAcknowledgeUnknown: boolean
  isRunning: boolean
  hasRefreshError: boolean
  isRefreshing: boolean
  onRetryFailed: () => void
  onAcknowledgeUnknown: () => void
  onRefreshData: () => void
}

export const OperationSummary = (props: OperationSummaryProps) => {
  const t = useTranslate()

  return (
    <div className={styles.summary}>
      <div className={styles.counts}>
        <span className={styles.count}>
          {t('admin.operations.result.success-count', { count: props.successCount })}
        </span>
        <span className={styles.count}>
          {t('admin.operations.result.failure-count', { count: props.failureCount })}
        </span>
        <span className={styles.count}>
          {t('admin.operations.result.unknown-count', { count: props.unknownCount })}
        </span>
      </div>

      {props.isRunning && (
        <div className={styles.notice} role="status">
          <Loader />
          <span>{t('admin.operations.result.running', { pending: props.pendingCount })}</span>
        </div>
      )}

      {props.hasUnresolvedUnknown && (
        <p className={styles.warning}>{t('admin.operations.result.unknown-blocked')}</p>
      )}

      {props.canAcknowledgeUnknown && (
        <Button variant="ghost" onClick={props.onAcknowledgeUnknown} disabled={props.isRunning}>
          {t('balance.acknowledge')}
        </Button>
      )}

      {!props.hasUnresolvedUnknown && !!props.unknownCount && (
        <p className={styles.note}>{t('admin.operations.result.unknown-note')}</p>
      )}

      {props.hasRefreshError && (
        <div className={styles.refresh} role="alert">
          <p>{t('admin.operations.result.refresh-error')}</p>
          <Button
            variant="ghost"
            onClick={props.onRefreshData}
            disabled={props.isRefreshing}
            aria-busy={props.isRefreshing}
          >
            {props.isRefreshing && <Loader />}
            {t('admin.balance.refresh.action')}
          </Button>
        </div>
      )}

      {!!props.retryableCount && (
        <Button
          variant="ghost"
          onClick={props.onRetryFailed}
          disabled={props.isRunning}
          aria-busy={props.isRunning}
        >
          {t('admin.operations.result.retry', { count: props.retryableCount })}
        </Button>
      )}

      {!!props.failureCount && !props.retryableCount && (
        <p className={styles.note}>{t('admin.operations.result.no-retry')}</p>
      )}
    </div>
  )
}
