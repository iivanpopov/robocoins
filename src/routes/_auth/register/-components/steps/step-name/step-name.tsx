import { useTranslate } from "@kanjou/react"

import WarningCircleBoldIcon from "~icons/ph/warning-circle-bold"

import { Button, Field, InputGroup, Loader } from "#/components/ui"
import { AuthLayout } from "#/routes/_auth/-components/auth-layout"

import { RegisterStepHeader } from "../../register-step-header"
import { useStepName } from "./hooks/use-step-name"

export const StepName = () => {
  const { state, functions, features } = useStepName()

  const t = useTranslate()

  return (
    <AuthLayout.Form method="post" noValidate onSubmit={functions.handleSubmit}>
      <AuthLayout.Root>
        <AuthLayout.Top>
          <RegisterStepHeader
            step={1}
            title={t("step.name.title")}
            description={t("step.name.about")}
          />
          <Field.Root>
            <Field.Group>
              <Field.Root data-invalid={!!features.form.errors.first || undefined}>
                <Field.Label htmlFor="given-name">{t("field.first-name.label")}</Field.Label>
                <InputGroup.Root size="lg">
                  <InputGroup.Input
                    id="given-name"
                    name="first"
                    autoComplete="given-name"
                    value={features.form.values.first}
                    onChange={(event) =>
                      features.form.handleChange("first", event.currentTarget.value)
                    }
                    required
                    aria-invalid={!!features.form.errors.first}
                    aria-describedby={
                      (!!features.form.errors.first && "given-name-error name-hint") || "name-hint"
                    }
                  />
                </InputGroup.Root>
                {!!features.form.errors.first && (
                  <Field.Error id="given-name-error" role={undefined}>
                    <WarningCircleBoldIcon />
                    {t("error.first-name-required")}
                  </Field.Error>
                )}
              </Field.Root>
              <Field.Root data-invalid={!!features.form.errors.last || undefined}>
                <Field.Label htmlFor="family-name">{t("field.last-name.label")}</Field.Label>
                <InputGroup.Root size="lg">
                  <InputGroup.Input
                    id="family-name"
                    name="last"
                    autoComplete="family-name"
                    value={features.form.values.last}
                    onChange={(event) =>
                      features.form.handleChange("last", event.currentTarget.value)
                    }
                    required
                    aria-invalid={!!features.form.errors.last}
                    aria-describedby={
                      (!!features.form.errors.last && "family-name-error name-hint") || "name-hint"
                    }
                  />
                </InputGroup.Root>
                {!!features.form.errors.last && (
                  <Field.Error id="family-name-error" role={undefined}>
                    <WarningCircleBoldIcon />
                    {t("error.last-name-required")}
                  </Field.Error>
                )}
              </Field.Root>
            </Field.Group>
            <Field.Description id="name-hint">{t("step.name.description")}</Field.Description>
          </Field.Root>
        </AuthLayout.Top>

        <AuthLayout.Bottom>
          <Button
            size="lg"
            type="submit"
            disabled={state.isSubmitting}
            aria-busy={state.isSubmitting}
            aria-label={t("action.next.title")}
          >
            {state.isSubmitting && <Loader />}
            {!state.isSubmitting && t("action.next.title")}
          </Button>
          <AuthLayout.Footer>{t.rich("caption.has-account", { to: "/login" })}</AuthLayout.Footer>
        </AuthLayout.Bottom>
      </AuthLayout.Root>
    </AuthLayout.Form>
  )
}
