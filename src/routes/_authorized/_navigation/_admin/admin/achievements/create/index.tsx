import { useTranslate } from '@kanjou/react'
import { Link, createFileRoute } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'

import { Button, IconButton, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { AchievementArtwork } from '#/routes/_authorized/-components/achievements'

import { AchievementFields } from '../-components/achievement-fields'
import { useCreateAchievementPage } from '../-hooks/use-create-achievement-page'
import { getAchievementError } from '../-lib/get-achievement-request-error'
import { focusResultHeading } from '../../-lib/focus-result-heading'

import styles from './index.module.css'

const CreateAchievementPage = () => {
  const { state, mutations, functions } = useCreateAchievementPage()

  const t = useTranslate()

  const error = getAchievementError(mutations.create.error)
  const errorMessage = error ? t(error) : undefined

  return (
    <Page.Root className={styles.page}>
      {!state.createdAchievement && (
        <>
          <Page.Header align="end">
            <IconButton
              nativeButton={false}
              render={<Link to="/admin/achievements" />}
              title={t('admin.achievements.title')}
            >
              <ArrowLeftBoldIcon />
            </IconButton>
            <Page.Heading>
              <Page.Title>{t('admin.achievements.create.title')}</Page.Title>
            </Page.Heading>
          </Page.Header>

          <form className={styles.form} noValidate onSubmit={functions.handleSubmit}>
            <AchievementFields
              draft={state.draft}
              errors={state.errors}
              previewCoins={state.previewCoins}
              isDisabled={mutations.create.isPending}
              onChange={functions.handleDraftChange}
            />

            {mutations.create.isError && (
              <RequestError
                error={mutations.create.error}
                fallback={t('admin.achievements.create.error')}
                message={errorMessage}
                onRetry={functions.handleRetry}
                isRetrying={mutations.create.isPending}
              />
            )}

            <Button type="submit" className={styles.submit} disabled={mutations.create.isPending}>
              {mutations.create.isPending && <Loader />}
              {!mutations.create.isPending && t('admin.achievements.create.submit')}
            </Button>
          </form>
        </>
      )}

      {!!state.createdAchievement && (
        <section className={styles.success}>
          <AchievementArtwork requiredCoins={state.createdAchievement.required_coins} size="lg" />
          <Page.Heading>
            <Page.Title ref={focusResultHeading} tabIndex={-1}>
              {t('admin.achievements.create.success.title')}
            </Page.Title>
            <Page.Description>
              {t('admin.achievements.create.success.description')}
            </Page.Description>
          </Page.Heading>

          <dl className={styles.summary}>
            <div className={styles.summaryRow}>
              <dt>{t('admin.achievements.form.name')}</dt>
              <dd>{state.createdAchievement.name}</dd>
            </div>
            {state.createdAchievement.required_coins !== null && (
              <div className={styles.summaryRow}>
                <dt>{t('admin.achievements.form.required')}</dt>
                <dd>
                  {t('achievements.required', {
                    count: state.createdAchievement.required_coins,
                  })}
                </dd>
              </div>
            )}
            <div className={styles.summaryRow}>
              <dt>{t('admin.achievements.form.type')}</dt>
              <dd>{t(`admin.achievements.form.type.${state.createdAchievement.type}`)}</dd>
            </div>
          </dl>

          <div className={styles.actions}>
            <Button nativeButton={false} render={<Link to="/admin/achievements" />}>
              {t('admin.achievements.create.success.open')}
            </Button>
            <Button variant="ghost" type="button" onClick={functions.handleCreateAnother}>
              {t('admin.achievements.create.success.another')}
            </Button>
          </div>
        </section>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/achievements/create/')({
  component: CreateAchievementPage,
})
