import { useTranslate } from '@kanjou/react'

import { AlertDialog } from '#/components/ui'

interface GroupDeleteDialogProps {
  groupName: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export const GroupDeleteDialog = ({
  isOpen,
  onOpenChange,
  groupName,
  onConfirm,
}: GroupDeleteDialogProps) => {
  const t = useTranslate()

  return (
    <AlertDialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialog.Content size="sm">
        <AlertDialog.Header>
          <AlertDialog.Title>{t('action.delete.confirm-title')}</AlertDialog.Title>
          <AlertDialog.Description>
            {t('admin.groups.delete.dialog-description', { group: groupName })}
          </AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
          <AlertDialog.Cancel>{t('action.cancel')}</AlertDialog.Cancel>
          <AlertDialog.Action data-variant="danger" onClick={onConfirm}>
            {t('action.confirm')}
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  )
}
