import { useTranslate } from '@kanjou/react'
import { Link, createFileRoute } from '@tanstack/react-router'

import { Button, IconButton, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError } from '#/routes/-components'
import { PageLayout } from '#/routes/-components/page-layout'

import { RewardCategoryName, RewardFields } from '../-components'
import { focusResultHeading } from '../../-lib'
import { useCreateRewardPage } from './-hooks'

import styles from './index.module.css'

const CreateRewardPage = () => {
  const { state, mutations, functions } = useCreateRewardPage()

  const t = useTranslate()

  return (
    <PageLayout.Root hasBottomSpace className={styles.page}>
      {!state.createdReward && (
        <>
          <PageLayout.Header align="end">
            <IconButton
              nativeButton={false}
              render={<Link to="/admin/catalog" />}
              title={t('navigation.catalog')}
            >
              <span aria-hidden="true" className="i-ph:arrow-left-bold" />
            </IconButton>
            <PageLayout.Heading>
              <PageLayout.Title>{t('admin.catalog.create.title')}</PageLayout.Title>
            </PageLayout.Heading>
          </PageLayout.Header>

          <form className={styles.form} noValidate onSubmit={functions.handleSubmit}>
            <RewardFields
              draft={state.draft}
              errors={state.errors}
              isDisabled={mutations.create.isPending}
              onChange={functions.handleDraftChange}
            />

            {mutations.create.isError && (
              <InlineError onRetry={functions.handleRetry} isRetrying={mutations.create.isPending}>
                {t(state.errorKey ?? 'admin.catalog.create.error')}
              </InlineError>
            )}

            <Button type="submit" className={styles.submit} disabled={mutations.create.isPending}>
              {mutations.create.isPending && <Loader />}
              {!mutations.create.isPending && t('admin.catalog.form.submit')}
            </Button>
          </form>
        </>
      )}

      {state.createdReward && (
        <section className={styles.success}>
          <span
            className={cn('i-ph:check-circle-bold', styles['success-icon'])}
            aria-hidden="true"
          />
          <PageLayout.Heading>
            <PageLayout.Title ref={focusResultHeading} tabIndex={-1}>
              {t('admin.catalog.create.success.title')}
            </PageLayout.Title>
            <PageLayout.Description>
              {t('admin.catalog.create.success.description')}
            </PageLayout.Description>
          </PageLayout.Heading>

          <dl className={styles.summary}>
            <div className={styles['summary-row']}>
              <dt>{t('admin.catalog.form.name')}</dt>
              <dd>{state.createdReward.name}</dd>
            </div>
            <div className={styles['summary-row']}>
              <dt>{t('admin.catalog.form.price')}</dt>
              <dd>
                {t('coins.amount', { count: state.createdReward.price })}
                <span className="i-ph:coin-bold" aria-hidden="true" />
              </dd>
            </div>
            <div className={styles['summary-row']}>
              <dt>{t('admin.catalog.type.label')}</dt>
              <dd>{t(`admin.catalog.type.${state.createdReward.type}`)}</dd>
            </div>
            <div className={styles['summary-row']}>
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
              className={styles['primary-action']}
            >
              {t('admin.catalog.create.success.open')}
            </Link>
            <button
              type="button"
              className={styles['secondary-action']}
              onClick={functions.handleCreateAnother}
            >
              {t('admin.catalog.create.success.another')}
            </button>
            <Link to="/admin/catalog" className={styles['secondary-action']}>
              {t('navigation.catalog')}
            </Link>
          </div>
        </section>
      )}
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/catalog/create/')({
  component: CreateRewardPage,
})
