import { useTranslate } from '@kanjou/react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import * as v from 'valibot'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'

import { Button, IconButton, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'

import { RewardActionNotice } from '../../-components/reward-action-notice'
import { RewardFields } from '../../-components/reward-fields'
import { RewardImagePicker } from '../../-components/reward-image-picker'
import { getRewardError } from '../../-lib/get-reward-request-error'
import { RewardParamsSchema } from '../../-schemas'

import { useRewardEditPage } from './-hooks/use-reward-edit-page'

import styles from './index.module.css'

const RewardEditPage = () => {
  const params = Route.useParams()

  return <RewardEditContent key={params.rewardId} />
}

export const Route = createFileRoute(
  '/_authorized/_navigation/_admin/admin/catalog/$rewardId/edit/',
)({
  params: {
    parse: (params) => {
      const result = v.safeParse(RewardParamsSchema, params)
      if (!result.success) throw notFound()
      return result.output
    },
  },
  component: RewardEditPage,
})

const RewardEditContent = () => {
  const { state, queries, functions, features } = useRewardEditPage()

  const t = useTranslate()

  const error = getRewardError(queries.reward.error)
  const errorMessage = error ? t(error) : undefined

  return (
    <Page.Root className={styles.page}>
      <Page.Header align="end">
        <IconButton
          onClick={functions.handleBack}
          title={t('admin.catalog.edit.back')}
          aria-label={t('admin.catalog.edit.back')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title>{t('admin.catalog.edit.title')}</Page.Title>
          <Page.Description>{t('admin.catalog.edit.description')}</Page.Description>
        </Page.Heading>
      </Page.Header>

      {state.isPending && <Loader grow />}

      {state.isError && (
        <RequestError
          error={queries.reward.error}
          fallback={t('admin.catalog.error.load')}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}

      {!!state.reward && (
        <>
          <form className={styles.form} noValidate onSubmit={functions.handleSubmit}>
            <RewardFields
              draft={state.draft}
              errors={state.errors}
              onChange={functions.handleDraftChange}
            />
            <RewardImagePicker picker={features.imagePicker} />

            {state.isNoticeVisible && (
              <RewardActionNotice
                title={t('admin.catalog.edit.notice.title')}
                description={t('admin.catalog.edit.notice.description')}
              />
            )}

            <div className={styles.actions}>
              <Button type="submit" disabled={!state.canSubmit}>
                {t('admin.catalog.edit.submit')}
              </Button>
              <Button
                type="button"
                data-variant="light"
                disabled={!state.canSubmit}
                onClick={functions.handleReset}
              >
                {t('admin.catalog.edit.reset')}
              </Button>
            </div>
          </form>
        </>
      )}
    </Page.Root>
  )
}
