import type { ReactNode } from "react"
import { useTranslate } from "@kanjou/react"
import { AlertDialog, Button, Checkbox, Field, Loader } from "@robocoins/ui"

import SignOutBoldIcon from "~icons/solar/logout-2-bold"

import type { GoogleSettingsNotice } from "#/routes/-features/google-oauth"
import { InlineError } from "#/routes/-components/inline-error"
import { Page } from "#/routes/-components/page"

import { GoogleAccountSettings } from "../google-account-settings"
import { useSettingsScreen } from "./hooks/use-settings-screen"

import styles from "./settings-screen.module.css"

export interface SettingsScreenProps {
  userId: number | null
  googleNotice?: GoogleSettingsNotice
  signInPrefix?: ReactNode
}

export const SettingsScreen = ({ userId, googleNotice, signInPrefix }: SettingsScreenProps) => {
  const { state, mutations, functions } = useSettingsScreen()

  const t = useTranslate()

  return (
    <Page.Root className={styles.root}>
      <Page.Header>
        <Page.Heading>
          <Page.Title>{t("navbar.settings")}</Page.Title>
        </Page.Heading>
      </Page.Header>

      {userId !== null && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{t("settings.section.sign-in")}</h2>
          {signInPrefix}
          <GoogleAccountSettings key={userId} userId={userId} googleNotice={googleNotice} />
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t("settings.section.appearance")}</h2>
        <Field.Root orientation="horizontal">
          <Checkbox
            id="settings-animations"
            size="lg"
            checked={state.animationsReduced}
            disabled={state.isSystemReducedMotion}
            onCheckedChange={functions.handleAnimationsChange}
            aria-describedby="settings-animations-description"
          />
          <Field.Label htmlFor="settings-animations" className={styles.checkboxLabel}>
            {t("settings.animations.disable")}
          </Field.Label>
        </Field.Root>
        {state.isSystemReducedMotion && (
          <Field.Description id="settings-animations-description">
            {t("settings.animations.system")}
          </Field.Description>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t("settings.section.session")}</h2>
        <AlertDialog.Root
          open={state.isLogoutDialogOpen}
          onOpenChange={functions.handleLogoutDialogOpenChange}
        >
          <AlertDialog.Trigger
            render={<Button data-variant="danger" />}
            disabled={mutations.logout.isPending}
          >
            <SignOutBoldIcon />
            {t("settings.logout")}
          </AlertDialog.Trigger>
          <AlertDialog.Content>
            <AlertDialog.Header>
              <AlertDialog.Title>{t("settings.logout.confirm.title")}</AlertDialog.Title>
              <AlertDialog.Description>
                {t("settings.logout.confirm.description")}
              </AlertDialog.Description>
            </AlertDialog.Header>
            {mutations.logout.isError && <InlineError>{t("settings.logout.error")}</InlineError>}
            <AlertDialog.Footer>
              <AlertDialog.Cancel disabled={mutations.logout.isPending}>
                {t("action.cancel")}
              </AlertDialog.Cancel>
              <AlertDialog.Action
                data-variant="danger"
                onClick={functions.handleLogout}
                disabled={mutations.logout.isPending}
                aria-busy={mutations.logout.isPending}
              >
                {mutations.logout.isPending && <Loader />}
                {t("settings.logout")}
              </AlertDialog.Action>
            </AlertDialog.Footer>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </section>
    </Page.Root>
  )
}
