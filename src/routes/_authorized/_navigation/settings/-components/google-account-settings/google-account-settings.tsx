import { useTranslate } from '@kanjou/react'

import { AlertDialog, Button, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError } from '#/routes/-components'
import type { GoogleSettingsNotice } from '#/routes/-lib'

import { MaskedReadOnlyField } from '../masked-read-only-field'
import { useGoogleAccountSettings } from './hooks'

import styles from './google-account-settings.module.css'

export const GoogleAccountSettings = ({
  userId,
  googleNotice,
}: {
  userId: number
  googleNotice?: GoogleSettingsNotice
}) => {
  const settings = useGoogleAccountSettings(userId)
  const t = useTranslate()

  const link = settings.googleLink.data
  const isStatusLoading = settings.googleLink.isFetching && !link?.linked

  return (
    <>
      {settings.showNotice && googleNotice === 'already_linked' && (
        <InlineError>{t('settings.google.already-linked')}</InlineError>
      )}
      {((settings.showNotice && googleNotice === 'error') ||
        settings.startLinkMutation.isError) && (
        <InlineError>{t('settings.google.link-error')}</InlineError>
      )}
      {(settings.googleLink.isPending || (isStatusLoading && !settings.googleLink.isError)) && (
        <div role="status" className={styles.status}>
          <Loader />
          {t('settings.google.loading')}
        </div>
      )}
      {settings.googleLink.isError && (
        <div className={styles['status-error']}>
          <InlineError>{t('settings.google.status-error')}</InlineError>
          <Button
            type="button"
            variant="link"
            onClick={settings.handleRetryStatus}
            disabled={settings.googleLink.isFetching}
            aria-busy={settings.googleLink.isFetching}
          >
            {t('settings.google.retry')}
          </Button>
        </div>
      )}
      {settings.googleLink.isSuccess && !isStatusLoading && !link?.linked && (
        <Button
          type="button"
          data-variant="light"
          className={styles.connect}
          disabled={settings.startLinkMutation.isPending}
          aria-busy={settings.startLinkMutation.isPending}
          onClick={settings.handleStartLink}
        >
          <span aria-hidden="true" className={cn('i-logos:google-icon', styles['google-icon'])} />
          {t('settings.google.add')}
        </Button>
      )}
      {(settings.googleLink.isSuccess || settings.isUnlinkOpen) && link?.linked && (
        <>
          {link.email && (
            <MaskedReadOnlyField
              key={link.email}
              id="settings-google-email"
              label={t('settings.google.email')}
              value={link.email}
              showLabel={t('settings.google.toggle-email')}
            />
          )}
          {!link.email && <p>{t('settings.google.connected')}</p>}
          <AlertDialog.Root
            open={settings.isUnlinkOpen}
            onOpenChange={settings.handleUnlinkOpenChange}
          >
            <AlertDialog.Trigger render={<Button variant="ghost" />}>
              {t('settings.google.unlink')}
            </AlertDialog.Trigger>
            <AlertDialog.Content>
              <AlertDialog.Header>
                <AlertDialog.Title>{t('settings.google.unlink-title')}</AlertDialog.Title>
                <AlertDialog.Description>
                  {t('settings.google.unlink-description')}
                </AlertDialog.Description>
              </AlertDialog.Header>
              {settings.unlink.isError && (
                <InlineError>{t('settings.google.unlink-error')}</InlineError>
              )}
              <AlertDialog.Footer>
                <AlertDialog.Cancel disabled={settings.unlink.isPending}>
                  {t('action.cancel')}
                </AlertDialog.Cancel>
                <AlertDialog.Action
                  data-variant="danger"
                  onClick={settings.handleUnlink}
                  disabled={settings.unlink.isPending}
                  aria-busy={settings.unlink.isPending}
                >
                  {settings.unlink.isPending && <Loader />}
                  {t('settings.google.unlink-confirm')}
                </AlertDialog.Action>
              </AlertDialog.Footer>
            </AlertDialog.Content>
          </AlertDialog.Root>
        </>
      )}
    </>
  )
}
