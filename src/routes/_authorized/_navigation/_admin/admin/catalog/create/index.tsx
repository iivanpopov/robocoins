import { useTranslate } from '@kanjou/react'
import { Link, createFileRoute } from '@tanstack/react-router'

import ArrowLeftBoldIcon from '~icons/ph/arrow-left-bold'
import CheckCircleBoldIcon from '~icons/ph/check-circle-bold'
import CoinBoldIcon from '~icons/ph/coin-bold'

import { Button, IconButton, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'

import { RewardCategoryName } from '../-components/reward-category-name'
import { RewardFields } from '../-components/reward-fields'
import { getRewardError } from '../-lib/get-reward-request-error'
import { focusResultHeading } from '../../-lib/focus-result-heading'

import { useCreateRewardPage } from './-hooks/use-create-reward-page'

import styles from './index.module.css'

const CreateRewardPage = () => {
  const { state, mutations, functions } = useCreateRewardPage()

  const t = useTranslate()

  const error = getRewardError(mutations.create.error)
  const errorMessage = error ? t(error) : undefined

  return (
    <Page.Root className={styles.page}>
      {!state.createdReward && (
        <>
          <Page.Header align="end">
            <IconButton
              nativeButton={false}
              render={<Link to="/admin/catalog" />}
              title={t('navigation.catalog')}
            >
              <ArrowLeftBoldIcon />
            </IconButton>
            <Page.Heading>
              <Page.Title>{t('admin.catalog.create.title')}</Page.Title>
            </Page.Heading>
          </Page.Header>

          <form className={styles.form} noValidate onSubmit={functions.handleSubmit}>
            <RewardFields
              draft={state.draft}
              errors={state.errors}
              isDisabled={mutations.create.isPending}
              onChange={functions.handleDraftChange}
            />

            {mutations.create.isError && (
              <RequestError
                error={mutations.create.error}
                fallback={t('admin.catalog.create.error')}
                message={errorMessage}
                onRetry={functions.handleRetry}
                isRetrying={mutations.create.isPending}
              />
            )}

            <Button type="submit" className={styles.submit} disabled={mutations.create.isPending}>
              {mutations.create.isPending && <Loader />}
              {!mutations.create.isPending && t('admin.catalog.form.submit')}
            </Button>
          </form>
        </>
      )}

      {!!state.createdReward && (
        <section className={styles.success}>
          <CheckCircleBoldIcon className={styles.successIcon} />
          <Page.Heading>
            <Page.Title ref={focusResultHeading} tabIndex={-1}>
              {t('admin.catalog.create.success.title')}
            </Page.Title>
            <Page.Description>{t('admin.catalog.create.success.description')}</Page.Description>
          </Page.Heading>

          <dl className={styles.summary}>
            <div className={styles.summaryRow}>
              <dt>{t('admin.catalog.form.name')}</dt>
              <dd>{state.createdReward.name}</dd>
            </div>
            <div className={styles.summaryRow}>
              <dt>{t('admin.catalog.form.price')}</dt>
              <dd>
                {t('coins.amount', { count: state.createdReward.price })}
                <CoinBoldIcon />
              </dd>
            </div>
            <div className={styles.summaryRow}>
              <dt>{t('admin.catalog.type.label')}</dt>
              <dd>{t(`admin.catalog.type.${state.createdReward.type}`)}</dd>
            </div>
            <div className={styles.summaryRow}>
              <dt>{t('categories.label')}</dt>
              <dd>
                <RewardCategoryName category={state.createdReward.course_category} />
              </dd>
            </div>
          </dl>

          <div className={styles.actions}>
            <Link
              to="/admin/catalog/$rewardId"
              params={{ rewardId: state.createdReward.id }}
              className={styles.primaryAction}
            >
              {t('admin.catalog.create.success.open')}
            </Link>
            <button
              type="button"
              className={styles.secondaryAction}
              onClick={functions.handleCreateAnother}
            >
              {t('admin.catalog.create.success.another')}
            </button>
            <Link to="/admin/catalog" className={styles.secondaryAction}>
              {t('navigation.catalog')}
            </Link>
          </div>
        </section>
      )}
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/catalog/create/')({
  component: CreateRewardPage,
})
