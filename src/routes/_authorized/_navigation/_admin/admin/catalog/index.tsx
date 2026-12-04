import { useTranslate } from '@kanjou/react'
import { Link, createFileRoute } from '@tanstack/react-router'

import { Button, Field, InputGroup, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError, ThemedChip } from '#/routes/-components'
import { PageLayout } from '#/routes/-components/page-layout'

import { RewardRow } from './-components'
import { ALL_FILTER, REWARD_FILTER_CATEGORY_OPTIONS, REWARD_TYPE_OPTIONS } from './-constants'
import { useCatalogPage } from './-hooks'

import styles from './index.module.css'

const CatalogPage = () => {
  const { state, functions } = useCatalogPage()

  const t = useTranslate()

  return (
    <PageLayout.Root className={styles.page}>
      <PageLayout.Header position="center">
        <PageLayout.Heading>
          <PageLayout.Title>{t('admin.catalog.title')}</PageLayout.Title>
        </PageLayout.Heading>
        <PageLayout.Actions>
          <Button nativeButton={false} render={<Link to="/admin/catalog/create" />}>
            <span className="i-ph:plus-bold" aria-hidden="true" />
            {t('admin.catalog.add')}
          </Button>
        </PageLayout.Actions>
      </PageLayout.Header>

      <div className={styles.filters}>
        <Field>
          <Field.Label htmlFor="catalog-search">{t('admin.catalog.search.label')}</Field.Label>
          <InputGroup.Root>
            <InputGroup.Addon align="inline-start">
              <span className="i-ph:magnifying-glass-bold" aria-hidden="true" />
            </InputGroup.Addon>
            <InputGroup.Input
              id="catalog-search"
              type="search"
              autoComplete="off"
              value={state.searchQuery}
              placeholder={t('admin.catalog.search.placeholder')}
              onChange={(event) => functions.handleSearchChange(event.target.value)}
            />
            {!!state.searchQuery && (
              <InputGroup.Addon align="inline-end">
                <InputGroup.Button
                  onClick={functions.handleClearSearch}
                  title={t('action.clear-search.title')}
                >
                  <span className="i-ph:x-bold" aria-hidden="true" />
                </InputGroup.Button>
              </InputGroup.Addon>
            )}
          </InputGroup.Root>
        </Field>

        <div className={styles['filter-group']}>
          <span className={styles['filter-label']}>{t('admin.catalog.type.label')}</span>
          <div className={styles.chips} role="group" aria-label={t('admin.catalog.type.label')}>
            <ThemedChip
              hasIcon={false}
              selected={state.type === ALL_FILTER}
              onClick={() => functions.handleTypeChange(ALL_FILTER)}
            >
              {t('filters.all-types')}
            </ThemedChip>
            {REWARD_TYPE_OPTIONS.map((type) => (
              <ThemedChip
                key={type}
                type={type}
                selected={state.type === type}
                onClick={() => functions.handleTypeChange(type)}
              >
                {t(`admin.catalog.type.${type}`)}
              </ThemedChip>
            ))}
          </div>
        </div>

        <div className={styles['filter-group']}>
          <span className={styles['filter-label']}>{t('categories.label')}</span>
          <div className={cn(styles.chips, styles.scroll)}>
            <ThemedChip
              hasIcon={false}
              selected={state.category === ALL_FILTER}
              onClick={() => functions.handleCategoryChange(ALL_FILTER)}
            >
              {t('filters.all-catalog-categories')}
            </ThemedChip>
            {REWARD_FILTER_CATEGORY_OPTIONS.map((category) => (
              <ThemedChip
                key={category}
                type="category"
                value={category}
                selected={state.category === category}
                onClick={() => functions.handleCategoryChange(category)}
              >
                {category === 'no category' && t('admin.catalog.category.none')}
                {category !== 'no category' && t('course.category', { category })}
              </ThemedChip>
            ))}
          </div>
        </div>
      </div>

      {state.isPending && <Loader grow />}

      {state.isError && (
        <InlineError onRetry={functions.handleRetry} isRetrying={state.isFetching}>
          {t(state.errorKey ?? 'admin.catalog.error.load')}
        </InlineError>
      )}

      {!state.isPending && !state.isError && !state.rewards.length && (
        <div className={styles.empty}>
          <span className="i-ph:storefront-bold" aria-hidden="true" />
          {!state.hasFilters && <p>{t('admin.catalog.empty')}</p>}
          {state.hasFilters && <p>{t('admin.catalog.empty.filtered')}</p>}
          {state.hasFilters && (
            <button
              type="button"
              className={styles['reset-button']}
              onClick={functions.handleResetFilters}
            >
              {t('filters.clear')}
            </button>
          )}
        </div>
      )}

      {!state.isPending && !state.isError && !!state.rewards.length && (
        <ul className={styles.list}>
          {state.rewards.map((reward) => (
            <li key={reward.id}>
              <RewardRow reward={reward} />
            </li>
          ))}
        </ul>
      )}
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/catalog/')({
  component: CatalogPage,
})
