import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'

import { AlertDialog, Button, Checkbox, Field, Loader } from '#/components/ui'
import { InlineError, PageLayout } from '#/routes/-components'
import { validateGoogleSettingsSearch } from '#/routes/-lib'

import { GoogleAccountSettings, MaskedReadOnlyField } from './-components'
import { useSettingsPage } from './-hooks'

import styles from './index.module.css'

const SettingsPage = () => {
  const { state, queries, mutations, functions } = useSettingsPage()

  const t = useTranslate()

  return (
    <PageLayout.Root variant={state.pageLayoutVariant} className={styles.page}>
      <PageLayout.Header>
        <PageLayout.Heading>
          <PageLayout.Title>{t('navbar.settings')}</PageLayout.Title>
        </PageLayout.Heading>
      </PageLayout.Header>

      {state.user && (
        <section className={styles.section}>
          <h2 className={styles['section-title']}>{t('settings.section.sign-in')}</h2>
          {state.isStudent && (
            <MaskedReadOnlyField
              key={`code-${state.user.user_id}`}
              id="settings-password"
              label={t('settings.password')}
              value={state.password}
              showLabel={t('field.password.show')}
              hideLabel={t('field.password.hide')}
              placeholder={t('field.password.caption')}
            >
              {queries.credentials.isError && (
                <InlineError
                  onRetry={functions.handleRetryCredentials}
                  isRetrying={queries.credentials.isFetching}
                >
                  {t('settings.credentials.error')}
                </InlineError>
              )}
            </MaskedReadOnlyField>
          )}
          <GoogleAccountSettings
            key={state.user.user_id}
            userId={state.user.user_id}
            googleNotice={state.googleNotice}
          />
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles['section-title']}>{t('settings.section.appearance')}</h2>
        <Field orientation="horizontal">
          <Checkbox
            id="settings-animations"
            size="lg"
            checked={state.animationsReduced}
            disabled={state.isSystemReducedMotion}
            onCheckedChange={functions.handleAnimationsChange}
            aria-describedby="settings-animations-description"
          />
          <Field.Label htmlFor="settings-animations" className={styles['checkbox-label']}>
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
        <h2 className={styles['section-title']}>{t('settings.section.session')}</h2>
        <AlertDialog.Root
          open={state.isLogoutDialogOpen}
          onOpenChange={functions.handleLogoutDialogOpenChange}
        >
          <AlertDialog.Trigger
            render={<Button data-variant="danger" />}
            disabled={mutations.logout.isPending}
          >
            <span aria-hidden="true" className="i-ph:sign-out-bold" />
            {t('settings.logout')}
          </AlertDialog.Trigger>
          <AlertDialog.Content size="sm">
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
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/settings/')({
  validateSearch: validateGoogleSettingsSearch,
  component: SettingsPage,
})
