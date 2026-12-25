import { useTranslate } from "@kanjou/react"

import type {
  OverrideAmountForm,
  OverrideAmountFormInput,
} from "#/routes/_authorized/_teacher/-schemas"
import { Button, Drawer, Field, Input } from "#/components/ui"
import { useForm } from "#/hooks/use-form"
import { OverrideAmountFormSchema } from "#/routes/_authorized/_teacher/-schemas"

import styles from "../../override-amount-drawer.module.css"

export interface OverrideAmountFormBodyProps {
  initialAmount: number
  onSubmit: (amount: number) => void
  onCancel: () => void
}

export const OverrideAmountFormBody = ({
  initialAmount,
  onSubmit,
  onCancel,
}: OverrideAmountFormBodyProps) => {
  const t = useTranslate()

  const form = useForm<OverrideAmountFormInput, OverrideAmountForm>({
    initialValues: {
      amount: String(initialAmount),
    },
    schema: OverrideAmountFormSchema,
  })

  const handleSubmit = form.handleSubmit((values) => {
    onSubmit(values.amount)
  })

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <Drawer.Body className={styles.form}>
        <Field.Root data-invalid={!!form.errors.amount || undefined}>
          <Field.Label htmlFor="override-reason-amount">
            {t("reasons.form.amount.label")}
          </Field.Label>
          <Input
            id="override-reason-amount"
            type="text"
            inputMode="decimal"
            value={form.values.amount}
            placeholder={t("reasons.form.amount.placeholder")}
            autoComplete="off"
            aria-invalid={!!form.errors.amount || undefined}
            onChange={(event) => form.handleChange("amount", event.target.value)}
            onBlur={() => form.handleBlur("amount")}
          />
          {!!form.errors.amount && <Field.Error>{t.unsafe(form.errors.amount)}</Field.Error>}
        </Field.Root>
      </Drawer.Body>

      <Drawer.Footer className={styles.actions}>
        <Button type="button" variant="ghost" onClick={onCancel}>
          {t("action.cancel")}
        </Button>
        <Button type="submit" disabled={form.isSubmitting}>
          {t("action.save")}
        </Button>
      </Drawer.Footer>
    </form>
  )
}
