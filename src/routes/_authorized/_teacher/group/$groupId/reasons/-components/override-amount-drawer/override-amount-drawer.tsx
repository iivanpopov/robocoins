import { useTranslate } from "@kanjou/react"

import { Drawer } from "#/components/ui"

import { OverrideAmountFormBody } from "./components/override-amount-form-body"

export interface OverrideAmountDrawerProps {
  isOpen: boolean
  reasonTitle: string
  baseAmount: number
  initialAmount: number
  onSubmit: (amount: number) => void
  onOpenChange: (isOpen: boolean) => void
}

export const OverrideAmountDrawer = ({
  isOpen,
  reasonTitle,
  baseAmount,
  initialAmount,
  onSubmit,
  onOpenChange,
}: OverrideAmountDrawerProps) => {
  const t = useTranslate()

  const handleClose = () => {
    onOpenChange(false)
  }

  return (
    <Drawer.Root open={isOpen} onOpenChange={onOpenChange} showSwipeHandle>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>{t("reasons.form.override.title", { title: reasonTitle })}</Drawer.Title>
          <Drawer.Description>
            {t("reasons.form.override.description", { amount: baseAmount })}
          </Drawer.Description>
        </Drawer.Header>
        <OverrideAmountFormBody
          initialAmount={initialAmount}
          onSubmit={onSubmit}
          onCancel={handleClose}
        />
      </Drawer.Content>
    </Drawer.Root>
  )
}
