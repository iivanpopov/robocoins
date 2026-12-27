import type { CSSProperties } from "react"
import { useTranslate } from "@kanjou/react"
import { Button, Field, InputGroup, Loader, Logo } from "@robocoins/ui"
import { createFileRoute } from "@tanstack/react-router"

import GoogleIcon from "~icons/logos/google-icon"
import WarningCircleBoldIcon from "~icons/solar/danger-circle-bold"
import EyeBoldIcon from "~icons/solar/eye-bold"
import EyeSlashBoldIcon from "~icons/solar/eye-closed-bold"
import LockSimpleBoldIcon from "~icons/solar/lock-keyhole-bold"

import { validateGoogleLoginSearch } from "#/routes/-features/google-oauth"

import { AuthLayout } from "../-components/auth-layout"
import { useLoginPage } from "./-hooks/use-login-page"

import authStyles from "#/routes/_auth/route.module.css"
import styles from "./index.module.css"

const RouteComponent = () => {
  const { state, mutations, functions, features } = useLoginPage()

  const t = useTranslate()

  return (
    <AuthLayout.Form
      method="post"
      className={styles.form}
      style={{ "--keyboard-inset": `${state.keyboardInset}px` } as CSSProperties}
      onSubmit={functions.handleSubmit}
    >
      <AuthLayout.Root className={styles.layout}>
        <AuthLayout.Top>
          <Logo className={authStyles.logo} />
          <AuthLayout.Title className={styles.title}>{t("action.login.title")}</AuthLayout.Title>
          <Field.Root>
            <Field.Label htmlFor="password">{t("field.password.caption")}</Field.Label>
            <InputGroup.Root size="lg">
              <InputGroup.Addon aria-hidden="true">
                <LockSimpleBoldIcon />
              </InputGroup.Addon>
              <InputGroup.Input
                id="password"
                name="password"
                autoComplete="current-password"
                type={state.passwordType}
                value={features.form.values.password}
                onChange={(event) => features.form.handleChange("password", event.target.value)}
                onBlur={() => features.form.handleBlur("password")}
                aria-invalid={state.hasPasswordError}
                aria-describedby={
                  (state.hasPasswordError && "password-error password-hint") || "password-hint"
                }
              />
              <InputGroup.Addon align="inline-end">
                <InputGroup.Button
                  size="lg"
                  onClick={functions.handleTogglePassword}
                  aria-label={t("field.password.show")}
                  aria-pressed={state.isPasswordVisible}
                  aria-controls="password"
                >
                  {!state.isPasswordVisible && <EyeBoldIcon />}
                  {state.isPasswordVisible && <EyeSlashBoldIcon />}
                </InputGroup.Button>
              </InputGroup.Addon>
            </InputGroup.Root>
            {state.hasPasswordError && (
              <Field.Error id="password-error">
                <WarningCircleBoldIcon />
                {state.isIncorrectPassword && t("error.incorrect-password")}
                {mutations.login.isError &&
                  !state.isIncorrectPassword &&
                  t("error.profile-entry-failed")}
                {!mutations.login.isError && t("error.password-length")}
              </Field.Error>
            )}
            <Field.Description id="password-hint">
              {t("action.login.description")}
            </Field.Description>
          </Field.Root>
          <Button
            size="lg"
            type="submit"
            className={styles.submit}
            disabled={state.isSignInDisabled}
            aria-busy={mutations.login.isPending}
            aria-label={t("action.enter.title")}
          >
            {mutations.login.isPending && <Loader />}
            {!mutations.login.isPending && t("action.enter.title")}
          </Button>
          <p className={styles.separator}>{t("auth.login.or")}</p>
          <Button
            size="lg"
            type="button"
            data-variant="light"
            disabled={state.isSignInDisabled}
            onClick={functions.handleGoogleLogin}
            aria-busy={mutations.google.isPending}
          >
            <GoogleIcon className={styles.googleIcon} />
            {t("auth.google.button")}
          </Button>
          {state.googleNotice === "not_linked" && (
            <AuthLayout.Error className={styles.googleError}>
              {t("auth.google.not-linked")}
            </AuthLayout.Error>
          )}
          {state.googleNotice === "session_expired" && (
            <AuthLayout.Error className={styles.googleError}>
              {t("auth.google.session-expired")}
            </AuthLayout.Error>
          )}
          {(state.googleNotice === "error" || mutations.google.isError) && (
            <AuthLayout.Error className={styles.googleError}>
              {t("auth.google.error")}
            </AuthLayout.Error>
          )}
          <AuthLayout.Footer>
            {t.rich("caption.has-no-account", { to: "/register" })}
          </AuthLayout.Footer>
        </AuthLayout.Top>
      </AuthLayout.Root>
    </AuthLayout.Form>
  )
}

export const Route = createFileRoute("/_auth/login/")({
  validateSearch: validateGoogleLoginSearch,
  component: RouteComponent,
})
