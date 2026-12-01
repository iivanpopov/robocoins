import { useTranslate } from '@kanjou/react'
import { Link, createFileRoute } from '@tanstack/react-router'

import { Button, IconButton, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { PageLayout } from '#/routes/-components/page-layout'
import { cn } from '#/utils/cn'

import { RewardCategoryName, RewardFields } from '../-components'
import { focusResultHeading } from '../../-utils'
// import { RewardImagePicker } from '../-components'
import { useCreateRewardPage } from './-hooks'

import styles from './index.module.css'

const CreateRewardPage = () => {
  const { state, mutations, functions } = useCreateRewardPage()
  // const { state, mutations, functions, features } = useCreateRewardPage()

  const t = useTranslate()

  return (
    <PageLayout.Root bottomSpace className={styles.page}>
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
              disabled={mutations.create.isPending}
              onChange={functions.handleDraftChange}
            />
            {/* No API integration: selected images are not included in the create request.
            <RewardImagePicker
              picker={features.imagePicker}
              disabled={mutations.create.isPending}
            />
            */}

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

          {/* No API integration: image previews do not represent saved reward images.
          {features.imagePicker.state.selection && (
            <div className={styles['image-preview']}>
              <h2 className={styles['preview-title']}>{t('admin.catalog.create.success.image')}</h2>
              <div className={styles['preview-body']}>
                <div className={styles['preview-media']}>
                  {!features.imagePicker.state.isPreviewBroken && (
                    <img
                      src={features.imagePicker.state.selection.url}
                      alt=""
                      onError={features.imagePicker.functions.handlePreviewError}
                    />
                  )}
                  {features.imagePicker.state.isPreviewBroken && (
                    <span className="i-ph:image-broken-bold" aria-hidden="true" />
                  )}
                </div>
                <p className={styles['preview-description']}>
                  {t('admin.catalog.create.success.image.description')}
                </p>
              </div>
              {features.imagePicker.state.isPreviewBroken && (
                <p className={styles['preview-error']} role="alert">
                  {t('admin.catalog.image.error.preview')}
                </p>
              )}
            </div>
          )}

          {!features.imagePicker.state.selection && (
            <p className={styles['image-empty']}>{t('admin.catalog.create.success.no-image')}</p>
          )}
          */}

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
