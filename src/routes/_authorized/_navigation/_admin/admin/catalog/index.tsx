import { useTranslate } from '@kanjou/react'
import { Link, createFileRoute } from '@tanstack/react-router'

import MagnifyingGlassBoldIcon from '~icons/ph/magnifying-glass-bold'
import PlusBoldIcon from '~icons/ph/plus-bold'
import StorefrontBoldIcon from '~icons/ph/storefront-bold'
import XBoldIcon from '~icons/ph/x-bold'

import { Button, ChipGroup, InputGroup, Loader } from '#/components/ui'
import { Page } from '#/routes/-components/page'
import { RequestError } from '#/routes/-components/request-error'
import { ThemedChip } from '#/routes/-components/themed-chip'

import { RewardRow } from './-components/reward-row'
import { ALL_FILTER, REWARD_FILTER_CATEGORY_OPTIONS, REWARD_TYPE_OPTIONS } from './-constants'
import { useCatalogPage } from './-hooks/use-catalog-page'
import { getRewardError } from './-lib/get-reward-request-error'

import styles from './index.module.css'

const CatalogPage = () => {
  const { state, queries, functions } = useCatalogPage()

  const t = useTranslate()

  const error = getRewardError(queries.rewards.error)
  const errorMessage = error ? t(error) : undefined

  return (
    <Page.Root className={styles.page}>
      <Page.Header position="center">
        <Page.Heading>
          <Page.Title>{t('admin.catalog.title')}</Page.Title>
        </Page.Heading>
        <Page.Actions>
          <Button nativeButton={false} render={<Link to="/admin/catalog/create" />}>
            <PlusBoldIcon />
            {t('admin.catalog.add')}
          </Button>
        </Page.Actions>
      </Page.Header>

      <div className={styles.filters}>
        <InputGroup.Root>
          <InputGroup.Addon align="inline-start">
            <MagnifyingGlassBoldIcon />
          </InputGroup.Addon>
          <InputGroup.Input
            id="catalog-search"
            type="search"
            autoComplete="off"
            value={state.searchQuery}
            placeholder={t('admin.catalog.search.placeholder')}
            aria-label={t('admin.catalog.search.placeholder')}
            onChange={(event) => functions.handleSearchChange(event.target.value)}
          />
          {!!state.searchQuery && (
            <InputGroup.Addon align="inline-end">
              <InputGroup.Button
                onClick={functions.handleClearSearch}
                title={t('action.clear-search.title')}
              >
                <XBoldIcon />
              </InputGroup.Button>
            </InputGroup.Addon>
          )}
        </InputGroup.Root>

        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>{t('admin.catalog.type.label')}</span>
          <ChipGroup.Root wrap aria-label={t('admin.catalog.type.label')}>
            <ChipGroup.Item
              type="button"
              selected={state.type === ALL_FILTER}
              onClick={() => functions.handleTypeChange(ALL_FILTER)}
            >
              {t('filters.all-types')}
            </ChipGroup.Item>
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
          </ChipGroup.Root>
        </div>

        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>{t('categories.label')}</span>
          <ChipGroup.Root aria-label={t('categories.label')}>
            <ChipGroup.Item
              type="button"
              selected={state.category === ALL_FILTER}
              onClick={() => functions.handleCategoryChange(ALL_FILTER)}
            >
              {t('filters.all-catalog-categories')}
            </ChipGroup.Item>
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
          </ChipGroup.Root>
        </div>
      </div>

      {state.isPending && <Loader grow />}

      {state.isError && (
        <RequestError
          error={queries.rewards.error}
          fallback={t('admin.catalog.error.load')}
          message={errorMessage}
          onRetry={functions.handleRetry}
          isRetrying={state.isFetching}
        />
      )}

      {!state.isPending && !state.isError && !state.rewards.length && (
        <div className={styles.empty}>
          <StorefrontBoldIcon />
          {!state.hasFilters && <p>{t('admin.catalog.empty')}</p>}
          {state.hasFilters && <p>{t('admin.catalog.empty.filtered')}</p>}
          {state.hasFilters && (
            <button
              type="button"
              className={styles.resetButton}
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
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_admin/admin/catalog/')({
  component: CatalogPage,
})
