import { useTranslate } from '@kanjou/react'
import { createFileRoute, Link, useParams } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import CheckCircleBoldIcon from '~icons/ph/check-circle-bold'
import TrashBoldIcon from '~icons/ph/trash-bold'

import { AlertDialog, Button, IconButton, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { AchievementArtwork } from '#/routes/_authorized/-components/achievements'

import { useDeleteAchievementPage } from '../../-hooks/use-delete-achievement-page'
import { getAchievementError } from '../../-lib/get-achievement-request-error'
import { parseAchievementIdParams } from '../../-lib/parse-achievement-id-params'

import styles from './index.module.css'

const DeleteAchievementPage = () => {
  const { state, queries, mutations, functions } = useDeleteAchievementPage()

  const t = useTranslate()

  const loadError = getAchievementError(queries.achievements.error)
  const loadErrorMessage = loadError ? t(loadError) : undefined
  const deleteError = getAchievementError(mutations.delete.error)
  const deleteErrorMessage = deleteError ? t(deleteError) : undefined

  return (
    <Page.Root className={styles.page}>
      <Page.Header align="end">
        <IconButton
          nativeButton={false}
          render={<Link to="/admin/achievements" />}
          title={t('admin.achievements.title')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.achievements.delete.title')}</Page.Title>
        </Page.Heading>
      </Page.Header>

      {state.isPending && <Loader grow />}

      {state.isError && (
        <RequestError
          error={queries.achievements.error}
          fallback={t('admin.achievements.error.load')}
          message={loadErrorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}

      {state.isNotFound && (
        <p className={styles.notice}>{t('admin.achievements.error.not-found')}</p>
      )}

      {!!state.achievement && !mutations.delete.isSuccess && (
        <section className={styles.section}>
          <div className={styles.achievement}>
            <AchievementArtwork requiredCoins={state.achievement.required_coins} size="lg" />
            <div className={styles.body}>
              <h2 className={styles.name}>{state.achievement.name}</h2>
              <p className={styles.description}>{state.achievement.description}</p>
              {state.achievement.required_coins !== null && (
                <p className={styles.threshold}>
                  {t('achievements.required', { count: state.achievement.required_coins })}
                </p>
              )}
            </div>
          </div>

          {mutations.delete.isError && (
            <RequestError
              error={mutations.delete.error}
              fallback={t('admin.achievements.delete.error')}
              message={deleteErrorMessage}
              onRetry={functions.handleConfirmDelete}
              isRetrying={mutations.delete.isPending}
            />
          )}

          <Button
            className={styles.danger}
            disabled={mutations.delete.isPending}
            onClick={() => functions.handleDialogOpenChange(true)}
          >
            {mutations.delete.isPending && <Loader />}
            {!mutations.delete.isPending && <TrashBoldIcon />}
            {!mutations.delete.isPending && t('admin.achievements.delete.action')}
          </Button>
        </section>
      )}

      {mutations.delete.isSuccess && !!state.deletedAchievement && (
        <section className={styles.section} role="status">
          <span aria-hidden="true" className={styles.successIcon}>
            <CheckCircleBoldIcon />
          </span>
          <Page.Heading>
            <Page.Title>{t('admin.achievements.delete.result.title')}</Page.Title>
            <Page.Description>{t('admin.achievements.delete.result.description')}</Page.Description>
          </Page.Heading>
          <p className={styles.deletedName}>{state.deletedAchievement.name}</p>
          <div className={styles.actions}>
            <Button nativeButton={false} render={<Link to="/admin/achievements" />}>
              {t('admin.achievements.create.success.open')}
            </Button>
          </div>
        </section>
      )}

      {!!state.achievement && (
        <AlertDialog.Root open={state.isDialogOpen} onOpenChange={functions.handleDialogOpenChange}>
          <AlertDialog.Content>
            <AlertDialog.Header>
              <AlertDialog.Title>{t('admin.achievements.delete.confirm.title')}</AlertDialog.Title>
              <AlertDialog.Description>
                {t('admin.achievements.delete.confirm.description', {
                  name: state.achievement.name,
                })}
              </AlertDialog.Description>
            </AlertDialog.Header>
            <AlertDialog.Footer>
              <AlertDialog.Cancel>{t('action.cancel')}</AlertDialog.Cancel>
              <AlertDialog.Action
                data-variant="danger"
                disabled={mutations.delete.isPending}
                onClick={functions.handleConfirmDelete}
              >
                {t('action.confirm')}
              </AlertDialog.Action>
            </AlertDialog.Footer>
          </AlertDialog.Content>
        </AlertDialog.Root>
      )}
    </Page.Root>
  )
}

const DeleteAchievementRoute = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/achievements/$achievementId/delete/',
  })

  return <DeleteAchievementPage key={params.achievementId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/achievements/$achievementId/delete/',
)({
  params: { parse: parseAchievementIdParams },
  component: DeleteAchievementRoute,
})
