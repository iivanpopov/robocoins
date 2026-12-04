import { useTranslate } from '@kanjou/react'

import type { BalanceTransactionResponse } from '#/api/types'
import { AlertDialog, Loader } from '#/components/ui'

import type { ApiErrorKind } from '../../../../-lib'

import styles from './cancel-transaction-dialog.module.css'

export interface CancelTransactionDialogProps {
  isOpen: boolean
  transaction: BalanceTransactionResponse | null
  isPending: boolean
  errorKind: ApiErrorKind | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export const CancelTransactionDialog = (props: CancelTransactionDialogProps) => {
  const t = useTranslate()

  return (
    <AlertDialog.Root open={props.isOpen} onOpenChange={props.onOpenChange}>
      <AlertDialog.Content size="sm">
        <AlertDialog.Header>
          <AlertDialog.Title>{t('admin.balance.cancel.confirm.title')}</AlertDialog.Title>
          {!!props.transaction && (
            <AlertDialog.Description>
              {t('admin.balance.cancel.confirm.description', {
                amount: props.transaction.amount,
              })}
            </AlertDialog.Description>
          )}
        </AlertDialog.Header>

        <div role="alert">
          {props.errorKind === 'session' && <p className={styles.error}>{t('error.session')}</p>}
          {props.errorKind === 'forbidden' && (
            <p className={styles.error}>{t('error.forbidden')}</p>
          )}
          {props.errorKind === 'other' && (
            <p className={styles.error}>{t('admin.balance.cancel.error')}</p>
          )}
        </div>

        <AlertDialog.Footer>
          <AlertDialog.Cancel disabled={props.isPending}>{t('action.cancel')}</AlertDialog.Cancel>
          <AlertDialog.Action
            data-variant="danger"
            onClick={props.onConfirm}
            disabled={props.isPending}
            aria-busy={props.isPending}
          >
            {props.isPending && <Loader />}
            {t('balance.cancel.action')}
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  )
}
