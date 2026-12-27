import { useTranslate } from "@kanjou/react"
import { Button, Field, InputGroup, Loader, Typography } from "@robocoins/ui"
import { Navigate } from "@tanstack/react-router"

import EyeBoldIcon from "~icons/solar/eye-bold"
import EyeSlashBoldIcon from "~icons/solar/eye-closed-bold"
import LockSimpleBoldIcon from "~icons/solar/lock-keyhole-bold"

import { useDisclosure } from "#/hooks/use-disclosure"
import { AuthLayout } from "#/routes/_auth/-components/auth-layout"

import { RegisterStep } from "../../../-constants"
import { useStepSuccess } from "./hooks/use-step-success"

import styles from "./step-success.module.css"

export const StepSuccess = () => {
  const { state, mutations, functions } = useStepSuccess()
  const revealed = useDisclosure()
  const t = useTranslate()

  const passwordLabel = (revealed.isOpen && t("field.password.hide")) || t("field.password.show")
  const passwordType = (revealed.isOpen && "text") || "password"

  if (!state.accessCode) {
    return <Navigate to="/register" search={{ step: RegisterStep.Name }} replace />
  }

  return (
    <AuthLayout.Root className={styles.root}>
      <AuthLayout.Top>
        <header className={styles.header}>
          <Typography
            variant="display"
            pixelify
            render={<AuthLayout.Title className={styles.title} />}
          >
            {t.rich("step.success.title")}
          </Typography>
          <Typography variant="caption">{t("step.success.description")}</Typography>
        </header>
        <Field.Root>
          <Field.Label htmlFor="access-code">{t("field.password.caption")}</Field.Label>
          <InputGroup.Root size="lg">
            <InputGroup.Addon aria-hidden="true">
              <LockSimpleBoldIcon />
            </InputGroup.Addon>
            <InputGroup.Input
              id="access-code"
              type={passwordType}
              readOnly
              value={state.accessCode}
              aria-describedby="access-code-hint"
            />
            <InputGroup.Addon align="inline-end">
              <InputGroup.Button
                size="lg"
                aria-label={passwordLabel}
                aria-pressed={revealed.isOpen}
                aria-controls="access-code"
                onClick={() => revealed.toggle()}
              >
                {revealed.isOpen && <EyeSlashBoldIcon />}
                {!revealed.isOpen && <EyeBoldIcon />}
              </InputGroup.Button>
            </InputGroup.Addon>
          </InputGroup.Root>
          <Field.Description id="access-code-hint">
            {t("step.success.password-hint")}
          </Field.Description>
        </Field.Root>
      </AuthLayout.Top>
      <AuthLayout.Bottom>
        <Button
          size="lg"
          type="button"
          disabled={mutations.login.isPending}
          aria-busy={mutations.login.isPending}
          aria-label={t("step.success.profile")}
          onClick={functions.handleProfile}
        >
          {mutations.login.isPending && <Loader />}
          {!mutations.login.isPending && t("step.success.profile")}
        </Button>
      </AuthLayout.Bottom>
    </AuthLayout.Root>
  )
}
