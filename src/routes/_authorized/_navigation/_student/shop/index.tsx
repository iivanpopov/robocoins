import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'
import * as v from 'valibot'

import { getShopRewardsShopGetQueryOptions } from '#/api/hooks/useGetShopRewardsShopGet'
import { getStudentRewardProgressStudentStudentIdRewardProgressGetQueryOptions } from '#/api/hooks/useGetStudentRewardProgressStudentStudentIdRewardProgressGet'
import type { StudentProfileResponse } from '#/api/types'
import { Button, Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { SpaceBackground } from '#/routes/_authorized/-components/space-background'
import { cn } from '#/utils/cn'

import { getStudentRewardCategoriesQueryOptions } from '../-utils'
import { RewardArtwork, RewardSymbol, ShopErrorComponent } from './-components'
import { useShopPage } from './-hooks'

import styles from './index.module.css'

const ShopSearchSchema = v.object({
  from: v.optional(v.picklist(['goal'])),
})

const ShopPage = () => {
  const { refs, state, functions } = useShopPage()
  const t = useTranslate()

  return (
    <main className={styles.shop} data-galaxy="" ref={refs.map}>
      <header
        className={cn(styles['shop-header'], !state.isRewardActive && styles['shop-header-solid'])}
      >
        {!state.isRewardActive && (
          <div className={styles['view-switch']} role="group" aria-label={t('shop.view.label')}>
            <Button
              type="button"
              aria-pressed={!state.isListView}
              onClick={functions.handleShowGalaxy}
            >
              <span aria-hidden="true" className="i-ph:planet-bold" />
              {t('shop.view.galaxy')}
            </Button>
            <Button
              type="button"
              aria-pressed={state.isListView}
              onClick={functions.handleShowList}
            >
              <span aria-hidden="true" className="i-ph:list-dashes-bold" />
              {t('shop.view.list')}
            </Button>
          </div>
        )}
        <div className={styles.balance} aria-label={t('shop.balance', { count: state.balance })}>
          <span>{t('coins.amount', { count: state.balance })}</span>
          <span className="i-ph:coin-bold" aria-hidden="true" />
        </div>
      </header>
      {state.isCatalogPending && (
        <div className={styles['catalog-feedback']}>
          <Loader />
        </div>
      )}
      {state.isCatalogError && (
        <div className={styles['catalog-feedback']}>
          <InlineError onRetry={functions.handleRetryCatalog} isRetrying={state.isCatalogFetching}>
            {t('error.description')}
          </InlineError>
        </div>
      )}
      <div className={styles['map-background']} hidden={state.isListView}>
        <SpaceBackground
          className={styles['star-background']}
          ref={refs.background}
          variant="shop"
        />
      </div>
      <div
        className={cn(
          styles['star-field'],
          (state.isRewardVisible || state.isListView) && styles['star-field-hidden'],
        )}
        aria-hidden={state.isRewardActive || state.isListView}
        inert={state.isRewardActive || state.isListView}
        onPointerDown={functions.handlePointerDown}
        onPointerMove={functions.handlePointerMove}
        onPointerUp={functions.handlePointerUp}
        onPointerCancel={functions.handlePointerCancel}
        onPointerLeave={functions.handlePointerLeave}
        onLostPointerCapture={functions.handleLostPointerCapture}
        onWheel={functions.handleWheel}
      >
        {state.stars.map((star) => (
          <button
            className={cn(styles.star)}
            key={star.reward.id}
            ref={(element) => {
              if (element) refs.starElements.current.set(star.reward.id, element)
              else refs.starElements.current.delete(star.reward.id)
            }}
            onClick={(event) => functions.handleOpenReward(star, event)}
            onFocus={(event) => functions.handleFocusStar(star, event)}
            style={{ '--glow': star.glow } as React.CSSProperties}
            aria-label={star.reward.name}
            aria-description={`${t(`shop.reward.type.${star.reward.type}`)} · ${t('shop.reward.cost')}: ${t('coins.amount', { count: star.reward.price })}`}
          >
            <span className={styles['star-visual']} aria-hidden="true">
              {star.reward.type === 'privilege' && (
                <span className={cn('i-ph:star-four-bold', styles['star-point'])} />
              )}
              {star.reward.type === 'reward' && (
                <span className={cn('i-ph:cube-bold', styles['star-point'])} />
              )}
              <RewardSymbol reward={star.reward} className={styles['star-symbol']} />
            </span>
            <span className={styles['star-label']} data-star-label="" aria-hidden="true">
              <span className={styles['star-name']}>{star.reward.name}</span>
              <span className={styles['star-price']}>
                {t('coins.amount', { count: star.reward.price })}
                <span className="i-ph:coin-bold" />
              </span>
            </span>
          </button>
        ))}
      </div>
      {state.isListView && (
        <section
          className={styles.catalog}
          aria-label={t('shop.view.list')}
          inert={state.isRewardActive}
        >
          <ul className={styles['reward-list']}>
            {state.rewards.map((reward) => (
              <li key={reward.id}>
                <button
                  type="button"
                  className={styles['reward-card']}
                  onClick={(event) => functions.handleOpenListReward(reward, event)}
                >
                  <div className={styles['card-artwork']}>
                    <RewardArtwork reward={reward} compact />
                  </div>
                  <span className={styles['card-content']}>
                    <span className={styles['card-name']}>{reward.name}</span>
                    <span className={styles['card-type']}>
                      {t(`shop.reward.type.${reward.type}`)}
                    </span>
                    <span className={styles['card-price']}>
                      {t('coins.amount', { count: reward.price })}
                      <span className="i-ph:coin-bold" aria-hidden="true" />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {state.isRewardVisible && state.selectedReward && (
        <section
          className={cn(styles.detail, state.isClosingReward && styles['detail-closing'])}
          data-shop-reward={state.isRewardOpen || undefined}
          data-shop-reward-closing={state.isClosingReward || undefined}
          onAnimationEnd={functions.handleRewardAnimationEnd}
          aria-label={state.selectedReward.name}
        >
          <div className={styles['detail-header']}>
            <Button
              className={styles.back}
              variant="link"
              onClick={functions.handleCloseReward}
              ref={refs.rewardBack}
            >
              <span className="i-ph:caret-left-bold" aria-hidden="true" />
              {t('shop.reward.back')}
            </Button>
          </div>
          <div className={styles['detail-scroll']}>
            <RewardArtwork reward={state.selectedReward} />
            <div className={styles['detail-content']}>
              <div className={styles['reward-meta']}>
                <span className={styles['reward-type']}>
                  <span
                    className={cn(
                      state.selectedReward.type === 'reward' && 'i-ph:cube-bold',
                      state.selectedReward.type === 'privilege' && 'i-ph:star-four-bold',
                    )}
                    aria-hidden="true"
                  />
                  {t(`shop.reward.type.${state.selectedReward.type}`)}
                </span>
                {state.selectedReward.course_category &&
                  state.selectedReward.course_category !== 'no category' && (
                    <span className={styles['reward-category']}>
                      {t('course.category', { category: state.selectedReward.course_category })}
                    </span>
                  )}
              </div>
              <h1 className={styles['detail-heading']}>{state.selectedReward.name}</h1>
              {state.rewardDescription && (
                <p className={styles.description}>{state.rewardDescription}</p>
              )}
              {state.isGoalSuccess && (
                <p role="status" aria-live="polite" className={styles['goal-status']}>
                  {t('shop.reward.goal.success')}
                </p>
              )}
              {state.isGoalError && (
                <InlineError
                  onRetry={functions.handleRetryGoal}
                  isRetrying={state.isGoalSaving}
                  className={styles['goal-error']}
                >
                  {t('shop.reward.goal.error')}
                </InlineError>
              )}
            </div>
          </div>
          <div className={styles['detail-footer']}>
            <div className={styles.price}>
              {t('coins.amount', { count: state.selectedReward.price })}
              <span className="i-ph:coin-bold" aria-hidden="true" />
            </div>
            <div className={styles['detail-actions']}>
              <Button
                type="button"
                onClick={functions.handleChangeGoal}
                disabled={state.isGoalBusy || state.isCurrentGoal}
                aria-busy={state.isGoalSaving}
              >
                {state.goalAction === 'loading' && t('shop.reward.goal.loading')}
                {state.goalAction === 'saving' && t('shop.reward.goal.saving')}
                {state.goalAction === 'current' && t('shop.reward.goal.current')}
                {state.goalAction === 'select' && t('shop.reward.goal.select')}
              </Button>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_student/shop/')({
  validateSearch: ShopSearchSchema,
  loader: async ({ context }) => {
    const profile = context.user as StudentProfileResponse
    await Promise.allSettled([
      context.queryClient.query(getShopRewardsShopGetQueryOptions()),
      context.queryClient.query(
        getStudentRewardCategoriesQueryOptions(context.queryClient, profile),
      ),
      context.queryClient
        .query(
          getStudentRewardProgressStudentStudentIdRewardProgressGetQueryOptions({
            path: { student_id: profile.id },
          }),
        )
        .catch(() => undefined),
    ])

    return {
      seed: profile.id,
    }
  },
  component: ShopPage,
  errorComponent: ShopErrorComponent,
})
