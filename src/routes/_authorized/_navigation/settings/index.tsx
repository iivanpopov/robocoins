import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'

import SignOutBoldIcon from '~icons/ph/sign-out-bold'

import { AlertDialog, Button, Checkbox, Field, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components/inline-error'
import { Page } from '#/routes/-components/page'
import { validateGoogleSettingsSearch } from '#/routes/-features/google-oauth'

import { GoogleAccountSettings } from './-components/google-account-settings/google-account-settings'
import { MaskedReadOnlyField } from './-components/masked-read-only-field'
import { useSettingsPage } from './-hooks/use-settings-page'

import styles from './index.module.css'

const SettingsPage = () => {
  const { state, queries, mutations, functions } = useSettingsPage()

  const t = useTranslate()

  return (
    <Page.Root className={styles.page}>
      <Page.Header>
        <Page.Heading>
          <Page.Title>{t('navbar.settings')}</Page.Title>
        </Page.Heading>
      </Page.Header>

      {!!state.user && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{t('settings.section.sign-in')}</h2>
          {state.isStudent && (
            <MaskedReadOnlyField.Root key={`code-${state.user.user_id}`}>
              <MaskedReadOnlyField.Label htmlFor="settings-password">
                {t('settings.password')}
              </MaskedReadOnlyField.Label>
              <MaskedReadOnlyField.Control
                id="settings-password"
                value={state.password}
                showLabel={t('field.password.show')}
                hideLabel={t('field.password.hide')}
                placeholder={t('field.password.caption')}
              />
              {queries.credentials.isError && (
                <InlineError
                  onRetry={functions.handleRetryCredentials}
                  isRetrying={queries.credentials.isFetching}
                >
                  {t('settings.credentials.error')}
                </InlineError>
              )}
            </MaskedReadOnlyField.Root>
          )}
          <GoogleAccountSettings
            key={state.user.user_id}
            userId={state.user.user_id}
            googleNotice={state.googleNotice}
          />
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t('settings.section.appearance')}</h2>
        <Field orientation="horizontal">
          <Checkbox
            id="settings-animations"
            size="lg"
            checked={state.animationsReduced}
            disabled={state.isSystemReducedMotion}
            onCheckedChange={functions.handleAnimationsChange}
            aria-describedby="settings-animations-description"
          />
          <Field.Label htmlFor="settings-animations" className={styles.checkboxLabel}>
            {t('settings.animations.disable')}
          </Field.Label>
        </Field>
        {state.isSystemReducedMotion && (
          <Field.Description id="settings-animations-description">
            {t('settings.animations.system')}
          </Field.Description>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t('settings.section.session')}</h2>
        <AlertDialog.Root
          open={state.isLogoutDialogOpen}
          onOpenChange={functions.handleLogoutDialogOpenChange}
        >
          <AlertDialog.Trigger
            render={<Button data-variant="danger" />}
            disabled={mutations.logout.isPending}
          >
            <SignOutBoldIcon />
            {t('settings.logout')}
          </AlertDialog.Trigger>
          <AlertDialog.Content>
            <AlertDialog.Header>
              <AlertDialog.Title>{t('settings.logout.confirm.title')}</AlertDialog.Title>
              <AlertDialog.Description>
                {t('settings.logout.confirm.description')}
              </AlertDialog.Description>
            </AlertDialog.Header>
            {mutations.logout.isError && <InlineError>{t('settings.logout.error')}</InlineError>}
            <AlertDialog.Footer>
              <AlertDialog.Cancel disabled={mutations.logout.isPending}>
                {t('action.cancel')}
              </AlertDialog.Cancel>
              <AlertDialog.Action
                data-variant="danger"
                onClick={functions.handleLogout}
                disabled={mutations.logout.isPending}
                aria-busy={mutations.logout.isPending}
              >
                {mutations.logout.isPending && <Loader />}
                {t('settings.logout')}
              </AlertDialog.Action>
            </AlertDialog.Footer>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </section>
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/settings/')({
  validateSearch: validateGoogleSettingsSearch,
  component: SettingsPage,
})
