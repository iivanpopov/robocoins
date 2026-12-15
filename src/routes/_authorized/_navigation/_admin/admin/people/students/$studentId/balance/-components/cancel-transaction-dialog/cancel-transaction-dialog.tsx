import { useTranslate } from '@kanjou/react'

import type { BalanceTransactionResponse } from '#/api/types'

import { AlertDialog, Loader } from '#/components/ui'
import { RequestError } from '#/routes/-components/request-error'

export interface CancelTransactionDialogProps {
  isOpen: boolean
  transaction: BalanceTransactionResponse | null
  isPending: boolean
  error: unknown
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export const CancelTransactionDialog = (props: CancelTransactionDialogProps) => {
  const t = useTranslate()

  return (
    <AlertDialog.Root open={props.isOpen} onOpenChange={props.onOpenChange}>
      <AlertDialog.Content>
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

        {!!props.error && (
          <RequestError error={props.error} fallback={t('admin.balance.cancel.error')} />
        )}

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
