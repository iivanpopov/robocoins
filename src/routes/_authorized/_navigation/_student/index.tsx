import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'

import { getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { getDailyTaskDailyStudentIdDailyTaskGetQueryOptions } from '#/api/hooks/useGetDailyTaskDailyStudentIdDailyTaskGet'
import { getStudentAchievementProgressStudentStudentIdAchievementsGetQueryOptions } from '#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet'
import { getStudentByIdStudentStudentIdGetQueryOptions } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { getStudentRewardProgressStudentStudentIdRewardProgressGetQueryOptions } from '#/api/hooks/useGetStudentRewardProgressStudentStudentIdRewardProgressGet'
import { getStudentStreakStudentStudentIdStreakGetQueryOptions } from '#/api/hooks/useGetStudentStreakStudentStudentIdStreakGet'
import { getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryOptions } from '#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet'
import { StudentProfileResponse } from '#/api/types'
import { Loader } from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { PageLayout } from '#/routes/-components/page-layout'
import { LAST_LOG_ON_STORAGE_KEY, STORAGE_YEAR_TTL_IN_MS } from '#/routes/-constants'
import { AchievementsPreview } from '#/routes/_authorized/-components/achievements-preview'
import { readExpiringStorage, writeExpiringStorage } from '#/utils/storage'

import {
  EarnWays,
  GoalCard,
  HistoryPreview,
  LeaderboardPreview,
  StudentHeader,
} from './-components'
import { DailyMission } from './-components/daily-mission'
import {
  getWeeklyLeaderboardQueryOptions,
  getWeeklyLeaderboardRankQueryOptions,
} from './-components/leaderboard'
import { HISTORY_TRANSACTION_FETCH_LIMIT } from './-constants'
import { useStudentPage } from './-hooks'
import { getSavedGoalProgressSnapshot, getStudentRewardCategoriesQueryOptions } from './-utils'

import styles from './index.module.css'

const getSavedLastLogOn = () => {
  const saved = readExpiringStorage(LAST_LOG_ON_STORAGE_KEY)
  if (typeof saved === 'number' && Number.isFinite(saved) && saved > 0) return saved
  return null
}

const StudentPage = () => {
  const { state, queries, functions } = useStudentPage()
  const t = useTranslate()

  return (
    <PageLayout.Root variant="comfortable" render={<main />} className={styles.page}>
      <StudentHeader
        name={state.profile.name}
        avatar={state.avatar}
        avatarRing={state.avatarRing}
        greetingVariant={state.greetingVariant}
        captionVariant={state.captionVariant}
        onOpenProfile={functions.handleOpenProfile}
      />
      {state.isGoalPending && <Loader grow role="status" aria-label={t('profile.goal.loading')} />}
      {state.isGoalError && (
        <InlineError onRetry={functions.handleRetryGoal} isRetrying={state.isGoalFetching}>
          {t('group.error')}
        </InlineError>
      )}
      {!state.isGoalPending && !state.isGoalError && (
        <GoalCard
          goal={state.goal}
          balance={state.profile.balance}
          remainingBalance={state.remainingBalance}
          progressPercent={state.goalProgressDisplay}
          isCompleted={state.goalCompleted}
          onOpenShop={functions.handleChangeGoal}
        />
      )}
      <DailyMission studentId={state.profile.id} />
      <AchievementsPreview.Root>
        <AchievementsPreview.Header>
          <AchievementsPreview.Title>{t('achievements.preview.title')}</AchievementsPreview.Title>
          <AchievementsPreview.AllLink />
        </AchievementsPreview.Header>
        <AchievementsPreview.Preview studentId={state.profile.id} limit={3} />
      </AchievementsPreview.Root>
      <EarnWays />
      <LeaderboardPreview />
      <HistoryPreview
        groups={state.groups}
        isPending={queries.history.isPending}
        isError={queries.history.isError}
        isFetching={queries.history.isFetching}
        onRetry={functions.handleRetryHistory}
        onViewAll={functions.handleViewHistory}
      />
    </PageLayout.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_student/')({
  beforeLoad: ({ context }) => {
    const renderedAt = Date.now()
    const studentId = (context.user as StudentProfileResponse).id
    const lastLogOn = getSavedLastLogOn() ?? renderedAt
    const goalProgressSnapshot = getSavedGoalProgressSnapshot(studentId)
    return { lastLogOn, renderedAt, goalProgressSnapshot }
  },
  loader: async ({ context }) => {
    const profile = context.user as StudentProfileResponse
    return Promise.allSettled([
      context.queryClient
        .query(
          getStudentByIdStudentStudentIdGetQueryOptions({
            path: { student_id: profile.id },
          }),
        )
        .catch(() => undefined),
      context.queryClient
        .query({
          ...getDailyTaskDailyStudentIdDailyTaskGetQueryOptions({
            path: { student_id: profile.id },
          }),
          retry: false,
          staleTime: 0,
        })
        .catch(() => undefined),
      context.queryClient
        .query({
          ...getStudentStreakStudentStudentIdStreakGetQueryOptions({
            path: { student_id: profile.id },
          }),
          retry: false,
          staleTime: 0,
        })
        .catch(() => undefined),
      context.queryClient.query(
        getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryOptions({
          path: { student_id: profile.id },
          query: { limit: HISTORY_TRANSACTION_FETCH_LIMIT },
        }),
      ),
      context.queryClient.query(
        getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions(),
      ),
      context.queryClient.query(
        getStudentRewardProgressStudentStudentIdRewardProgressGetQueryOptions({
          path: { student_id: profile.id },
        }),
      ),
      context.queryClient
        .query(
          getStudentAchievementProgressStudentStudentIdAchievementsGetQueryOptions({
            path: { student_id: profile.id },
          }),
        )
        .catch(() => undefined),
      context.queryClient
        .query(getStudentRewardCategoriesQueryOptions(context.queryClient, profile))
        .catch(() => undefined),
      context.queryClient.infiniteQuery(getWeeklyLeaderboardQueryOptions(3)).catch(() => undefined),
      context.queryClient
        .query(getWeeklyLeaderboardRankQueryOptions(profile.id))
        .catch(() => undefined),
    ])
  },
  onEnter: () => {
    writeExpiringStorage(LAST_LOG_ON_STORAGE_KEY, Date.now(), STORAGE_YEAR_TTL_IN_MS)
  },
  component: StudentPage,
})
