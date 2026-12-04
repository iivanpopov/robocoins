import { useTranslate } from '@kanjou/react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import * as v from 'valibot'

import { IconButton, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { PageLayout } from '#/routes/-components/page-layout'

import { RewardCategoryName } from '../-components'
import { RewardParamsSchema } from '../-schemas'
import { useRewardDetailPage } from './-hooks'

import styles from './index.module.css'

const RewardDetailPage = () => {
  const params = Route.useParams()

  return <RewardDetailContent key={params.rewardId} />
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/catalog/$rewardId/')({
  params: {
    parse: (params) => {
      const result = v.safeParse(RewardParamsSchema, params)
      if (!result.success) throw notFound()
      return result.output
    },
  },
  component: RewardDetailPage,
})

const RewardDetailContent = () => {
  const { state, functions } = useRewardDetailPage()

  const t = useTranslate()

  return (
    <PageLayout.Root hasBottomSpace className={styles.page}>
      <PageLayout.Header align="end">
        <IconButton
          onClick={functions.handleBack}
          title={t('navigation.catalog')}
          aria-label={t('navigation.catalog')}
        >
          <span aria-hidden="true" className="i-ph:arrow-left-bold" />
        </IconButton>
        <PageLayout.Heading>
          <PageLayout.Title className={styles.title}>
            {state.reward?.name ?? t('admin.catalog.details.title')}
          </PageLayout.Title>
          {!!state.reward && (
            <p className={styles.meta}>
              <span>{t(`admin.catalog.type.${state.reward.type}`)},</span>
              <RewardCategoryName category={state.reward.course_category} />
            </p>
          )}
          {!!state.reward && (
            <p className={styles.price}>
              {t('coins.amount', { count: state.reward.price })}
              <span className="i-ph:coin-bold" aria-hidden="true" />
            </p>
          )}
        </PageLayout.Heading>
      </PageLayout.Header>

      {state.isPending && <Loader grow />}

      {state.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={state.isFetching}>
          {t(state.errorKey ?? 'admin.catalog.error.load')}
        </InlineError>
      )}

      {!!state.reward && (
        <>
          {!!state.reward.description?.trim() && (
            <section className={styles.section}>
              <h2 className={styles['section-title']}>{t('field.description.label')}</h2>
              <p className={styles.description}>{state.reward.description}</p>
            </section>
          )}
        </>
      )}
    </PageLayout.Root>
  )
}
