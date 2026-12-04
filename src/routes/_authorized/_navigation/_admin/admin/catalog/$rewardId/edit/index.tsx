import { useTranslate } from '@kanjou/react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import * as v from 'valibot'

import { Button, IconButton, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { PageLayout } from '#/routes/-components/page-layout'

import { RewardActionNotice, RewardFields, RewardImagePicker } from '../../-components'
import { RewardParamsSchema } from '../../-schemas'
import { useRewardEditPage } from './-hooks'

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
  const { state, functions, features } = useRewardEditPage()

  const t = useTranslate()

  return (
    <PageLayout.Root hasBottomSpace className={styles.page}>
      <PageLayout.Header align="end">
        <IconButton
          onClick={functions.handleBack}
          title={t('admin.catalog.edit.back')}
          aria-label={t('admin.catalog.edit.back')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title>{t('admin.catalog.edit.title')}</PageLayout.Title>
          <PageLayout.Description>{t('admin.catalog.edit.description')}</PageLayout.Description>
        </PageLayout.Heading>
      </PageLayout.Header>

      {state.isPending && <Loader grow />}

      {state.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={state.isFetching}>
          {t(state.errorKey ?? 'admin.catalog.error.load')}
        </InlineError>
      )}

      {state.reward && (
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
    </PageLayout.Root>
  )
}
