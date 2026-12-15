import { useTranslate } from '@kanjou/react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import * as v from 'valibot'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import CoinBoldIcon from '~icons/ph/coin-bold'

import { IconButton, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'

import { RewardCategoryName } from '../-components/reward-category-name'
import { getRewardError } from '../-lib/get-reward-request-error'
import { RewardParamsSchema } from '../-schemas'

import { useRewardDetailPage } from './-hooks/use-reward-detail-page'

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
  const { state, queries, functions } = useRewardDetailPage()

  const t = useTranslate()

  const error = getRewardError(queries.reward.error)
  const errorMessage = error ? t(error) : undefined

  return (
    <Page.Root className={styles.page}>
      <Page.Header align="end">
        <IconButton
          onClick={functions.handleBack}
          title={t('navigation.catalog')}
          aria-label={t('navigation.catalog')}
        >
          <ArrowLeftBoldIcon />
        </IconButton>
        <Page.Heading>
          <Page.Title className={styles.title}>
            {state.reward?.name ?? t('admin.catalog.details.title')}
          </Page.Title>
          {!!state.reward && (
            <p className={styles.meta}>
              <span>{t(`admin.catalog.type.${state.reward.type}`)},</span>
              <RewardCategoryName category={state.reward.course_category} />
            </p>
          )}
          {!!state.reward && (
            <p className={styles.price}>
              {t('coins.amount', { count: state.reward.price })}
              <CoinBoldIcon />
            </p>
          )}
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
          {!!state.reward.description?.trim() && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{t('field.description.label')}</h2>
              <p className={styles.description}>{state.reward.description}</p>
            </section>
          )}
        </>
      )}
    </Page.Root>
  )
}
