import { useTranslate } from '@kanjou/react'

import { Drawer } from '#/components/ui'

import { ReasonFormBody } from './components/reason-form-body'

export interface ReasonFormDrawerProps {
  isOpen: boolean
  isEdit: boolean
  initialTitle: string
  initialAmount: number | null
  existingTitles: ReadonlySet<string>
  onSubmit: (values: { title: string; amount: number }) => void
  onOpenChange: (isOpen: boolean) => void
}

export const ReasonFormDrawer = ({
  isOpen,
  isEdit,
  initialTitle,
  initialAmount,
  existingTitles,
  onSubmit,
  onOpenChange,
}: ReasonFormDrawerProps) => {
  const t = useTranslate()

  const handleClose = () => {
    onOpenChange(false)
  }

  return (
    <Drawer.Root open={isOpen} onOpenChange={onOpenChange} showSwipeHandle>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>
            {isEdit && t('reasons.form.edit.title')}
            {!isEdit && t('reasons.form.create.title')}
          </Drawer.Title>
        </Drawer.Header>
        <ReasonFormBody
          initialTitle={initialTitle}
          initialAmount={initialAmount}
          existingTitles={existingTitles}
          onSubmit={onSubmit}
          onCancel={handleClose}
        />
      </Drawer.Content>
    </Drawer.Root>
  )
}
