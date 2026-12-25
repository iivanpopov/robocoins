import { useTranslate } from "@kanjou/react"

import { Button, Drawer, Field, Input } from "#/components/ui"
import { useForm } from "#/hooks/use-form"

import type { ReasonForm, ReasonFormInput } from "../../../../-schemas"
import { REASON_TITLE_MAX_LENGTH } from "../../../../-constants"
import { normalizeReasonTitle } from "../../../../-lib/normalize-reason-title"
import { ReasonFormSchema } from "../../../../-schemas"

import styles from "../../reason-form-drawer.module.css"

export interface ReasonFormBodyProps {
  initialTitle: string
  initialAmount: number | null
  existingTitles: ReadonlySet<string>
  onSubmit: (values: { title: string; amount: number }) => void
  onCancel: () => void
}

export const ReasonFormBody = ({
  initialTitle,
  initialAmount,
  existingTitles,
  onSubmit,
  onCancel,
}: ReasonFormBodyProps) => {
  const t = useTranslate()

  const form = useForm<ReasonFormInput, ReasonForm>({
    initialValues: {
      title: initialTitle,
      amount: initialAmount === null ? "" : String(initialAmount),
    },
    schema: ReasonFormSchema,
  })

  const handleSubmit = form.handleSubmit((values) => {
    if (existingTitles.has(normalizeReasonTitle(values.title))) {
      form.setError("title", "reasons.form.title.duplicate")
      return
    }
    onSubmit({
      title: values.title,
      amount: values.amount,
    })
  })

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <Drawer.Body className={styles.form}>
        <Field.Root data-invalid={!!form.errors.title || undefined}>
          <Field.Label htmlFor="custom-reason-title">{t("reasons.form.title.label")}</Field.Label>
          <Input
            id="custom-reason-title"
            value={form.values.title}
            maxLength={REASON_TITLE_MAX_LENGTH}
            placeholder={t("reasons.form.title.placeholder")}
            autoComplete="off"
            aria-invalid={!!form.errors.title || undefined}
            onChange={(event) => form.handleChange("title", event.target.value)}
            onBlur={() => form.handleBlur("title")}
          />
          {!!form.errors.title && <Field.Error>{t.unsafe(form.errors.title)}</Field.Error>}
        </Field.Root>

        <Field.Root data-invalid={!!form.errors.amount || undefined}>
          <Field.Label htmlFor="custom-reason-amount">{t("reasons.form.amount.label")}</Field.Label>
          <Input
            id="custom-reason-amount"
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
