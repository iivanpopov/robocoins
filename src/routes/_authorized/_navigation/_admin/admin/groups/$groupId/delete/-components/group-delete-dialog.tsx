import { useTranslate } from '@kanjou/react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '#/components/ui'

interface GroupDeleteDialogProps {
  groupName: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export const GroupDeleteDialog = (props: GroupDeleteDialogProps) => {
  const t = useTranslate()

  return (
    <AlertDialog open={props.open} onOpenChange={props.onOpenChange}>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>{t('action.delete.confirm-title')}</AlertDialogTitle>
          <AlertDialogDescription>
            {t('admin.groups.delete.dialog-description', { group: props.groupName })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('action.cancel')}</AlertDialogCancel>
          <AlertDialogAction data-variant="danger" onClick={props.onConfirm}>
            {t('action.confirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
