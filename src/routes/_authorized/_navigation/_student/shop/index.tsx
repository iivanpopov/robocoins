import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'
import * as v from 'valibot'

import { getShopRewardsShopGetQueryOptions } from '#/api/hooks/useGetShopRewardsShopGet'
import { getStudentRewardProgressStudentStudentIdRewardProgressGetQueryOptions } from '#/api/hooks/useGetStudentRewardProgressStudentStudentIdRewardProgressGet'
import type { StudentProfileResponse } from '#/api/types'
import { Button, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError } from '#/routes/-components'
import { SpaceBackground } from '#/routes/_authorized/-components/space-background'

import { getStudentRewardCategoriesQueryOptions } from '../-lib'
import { RewardArtwork, RewardSymbol } from './-components'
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
        className={cn(
          styles.shopHeader,
          !state.isRewardActive && state.isListView && styles.shopHeaderSolid,
        )}
      >
        {!state.isRewardActive && (
          <div className={styles.viewSwitch} role="group" aria-label={t('shop.view.label')}>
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
        <div className={styles.catalogFeedback}>
          <Loader />
        </div>
      )}
      {state.isCatalogError && (
        <div className={styles.catalogFeedback}>
          <InlineError onRetry={functions.handleRetryCatalog} isRetrying={state.isCatalogFetching}>
            {t('error.description')}
          </InlineError>
        </div>
      )}
      <div className={styles.mapBackground} hidden={state.isListView}>
        <SpaceBackground className={styles.starBackground} ref={refs.background} variant="shop" />
      </div>
      <div
        className={cn(
          styles.starField,
          (state.isRewardVisible || state.isListView) && styles.starFieldHidden,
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
            <span className={styles.starVisual} aria-hidden="true">
              {star.reward.type === 'privilege' && (
                <span className={cn('i-ph:star-four-bold', styles.starPoint)} />
              )}
              {star.reward.type === 'reward' && (
                <span className={cn('i-ph:cube-bold', styles.starPoint)} />
              )}
              <RewardSymbol reward={star.reward} className={styles.starSymbol} />
            </span>
            <span className={styles.starLabel} data-star-label="" aria-hidden="true">
              <span className={styles.starName}>{star.reward.name}</span>
              <span className={styles.starPrice}>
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
          <ul className={styles.rewardList}>
            {state.rewards.map((reward) => (
              <li key={reward.id}>
                <button
                  type="button"
                  className={styles.rewardCard}
                  onClick={(event) => functions.handleOpenListReward(reward, event)}
                >
                  <div className={styles.cardArtwork}>
                    <RewardArtwork reward={reward} isCompact />
                  </div>
                  <span className={styles.cardContent}>
                    <span className={styles.cardName}>{reward.name}</span>
                    <span className={styles.cardType}>{t(`shop.reward.type.${reward.type}`)}</span>
                    <span className={styles.cardPrice}>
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
      {state.isRewardVisible && !!state.selectedReward && (
        <section
          className={cn(styles.detail, state.isClosingReward && styles.detailClosing)}
          data-shop-reward={state.isRewardOpen || undefined}
          data-shop-reward-closing={state.isClosingReward || undefined}
          onAnimationEnd={functions.handleRewardAnimationEnd}
          aria-label={state.selectedReward.name}
        >
          <div className={styles.detailHeader}>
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
          <div className={styles.detailScroll}>
            <RewardArtwork reward={state.selectedReward} />
            <div className={styles.detailContent}>
              <div className={styles.rewardMeta}>
                <span className={styles.rewardType}>
                  <span
                    className={cn(
                      state.selectedReward.type === 'reward' && 'i-ph:cube-bold',
                      state.selectedReward.type === 'privilege' && 'i-ph:star-four-bold',
                    )}
                    aria-hidden="true"
                  />
                  {t(`shop.reward.type.${state.selectedReward.type}`)}
                </span>
                {!!state.selectedReward.course_category &&
                  state.selectedReward.course_category !== 'no category' && (
                    <span className={styles.rewardCategory}>
                      {t('course.category', { category: state.selectedReward.course_category })}
                    </span>
                  )}
              </div>
              <h1 className={styles.detailHeading}>{state.selectedReward.name}</h1>
              {!!state.rewardDescription && (
                <p className={styles.description}>{state.rewardDescription}</p>
              )}
              {state.isGoalSuccess && (
                <p role="status" aria-live="polite" className={styles.goalStatus}>
                  {t('shop.reward.goal.success')}
                </p>
              )}
              {state.isGoalError && (
                <InlineError
                  onRetry={functions.handleRetryGoal}
                  isRetrying={state.isGoalSaving}
                  className={styles.goalError}
                >
                  {t('shop.reward.goal.error')}
                </InlineError>
              )}
            </div>
          </div>
          <div className={styles.detailFooter}>
            <div className={styles.price}>
              {t('coins.amount', { count: state.selectedReward.price })}
              <span className="i-ph:coin-bold" aria-hidden="true" />
            </div>
            <div className={styles.detailActions}>
              <Button
                type="button"
                onClick={functions.handleChangeGoal}
                disabled={state.isGoalBusy}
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
  loader: async (props) => {
    const profile = props.context.user as StudentProfileResponse
    await Promise.allSettled([
      props.context.queryClient.query(getShopRewardsShopGetQueryOptions()),
      props.context.queryClient.query(
        getStudentRewardCategoriesQueryOptions(props.context.queryClient, profile),
      ),
      props.context.queryClient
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
})
