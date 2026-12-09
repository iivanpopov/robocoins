import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'

import { getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { getDailyTaskDailyStudentIdDailyTaskGetQueryOptions } from '#/api/hooks/useGetDailyTaskDailyStudentIdDailyTaskGet'
import { getStudentAchievementProgressStudentStudentIdAchievementsGetQueryOptions } from '#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet'
import { getStudentByIdStudentStudentIdGetQueryOptions } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { getStudentRewardProgressStudentStudentIdRewardProgressGetQueryOptions } from '#/api/hooks/useGetStudentRewardProgressStudentStudentIdRewardProgressGet'
import { getStudentStreakStudentStudentIdStreakGetQueryOptions } from '#/api/hooks/useGetStudentStreakStudentStudentIdStreakGet'
import { getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryOptions } from '#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet'
import type { StudentProfileResponse } from '#/api/types'
import { Loader } from '#/components/ui'
import { writeExpiringStorage } from '#/lib/local-storage'
import { InlineError } from '#/routes/-components/inline-error'
import { Page } from '#/routes/-components/page'
import { LAST_LOG_ON_STORAGE_KEY, STORAGE_YEAR_TTL_IN_MS } from '#/routes/-constants/constants'
import { queryClient } from '#/routes/-lib/query'
import { AchievementsPreview } from '#/routes/_authorized/-components/achievements-preview'

import { DailyMission } from './-components/daily-mission'
import { EarnWays } from './-components/earn-ways'
import { GoalCard } from './-components/goal-card'
import { HistoryPreview } from './-components/history-preview'
import { LeaderboardPreview } from './-components/leaderboard'
import {
  getWeeklyLeaderboardQueryOptions,
  getWeeklyLeaderboardRankQueryOptions,
} from './-components/leaderboard'
import { Snowfall } from './-components/snowfall'
import { StudentHeader } from './-components/student-header'
import { WinterScene } from './-components/winter-scene'
import { HISTORY_TRANSACTION_FETCH_LIMIT, STUDENT_WINTER } from './-constants/constants'
import { useStudentPage } from './-hooks/use-student-page'
import { getSavedLastLogOn } from './-lib/get-saved-last-log-on'
import { getSavedGoalProgressSnapshot } from './-lib/goal-progress'
import { getStudentRewardCategoriesQueryOptions } from './-lib/reward-eligibility'

import styles from './index.module.css'

const StudentPage = () => {
  const { state, queries, functions } = useStudentPage()

  const t = useTranslate()

  return (
    <Page.Root render={<main />} className={styles.root}>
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
        <GoalCard.Root>
          <GoalCard.Content
            goal={state.goal}
            balance={state.profile.balance}
            remainingBalance={state.remainingBalance}
            progressPercent={state.goalProgressDisplay}
            isCompleted={state.goalCompleted}
            onOpenShop={functions.handleChangeGoal}
          />
          {STUDENT_WINTER && <GoalCard.Snow />}
        </GoalCard.Root>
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
      {STUDENT_WINTER && <WinterScene />}
      {STUDENT_WINTER && <Snowfall />}
    </Page.Root>
  )
}

export const Route = createFileRoute('/_authorized/_navigation/_student/')({
  beforeLoad: ({ context }) => {
    const studentId = (context.user as StudentProfileResponse).id
    const lastLogOn = getSavedLastLogOn() ?? Date.now()
    const goalProgressSnapshot = getSavedGoalProgressSnapshot(studentId)
    return { lastLogOn, goalProgressSnapshot }
  },
  loader: async ({ context }) => {
    const profile = context.user as StudentProfileResponse
    return Promise.allSettled([
      queryClient
        .query(
          getStudentByIdStudentStudentIdGetQueryOptions({
            path: { student_id: profile.id },
          }),
        )
        .catch(() => undefined),
      queryClient
        .query({
          ...getDailyTaskDailyStudentIdDailyTaskGetQueryOptions({
            path: { student_id: profile.id },
          }),
          retry: false,
          staleTime: 0,
        })
        .catch(() => undefined),
      queryClient
        .query({
          ...getStudentStreakStudentStudentIdStreakGetQueryOptions({
            path: { student_id: profile.id },
          }),
          retry: false,
          staleTime: 0,
        })
        .catch(() => undefined),
      queryClient.query(
        getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryOptions({
          path: { student_id: profile.id },
          query: { limit: HISTORY_TRANSACTION_FETCH_LIMIT },
        }),
      ),
      queryClient.query(getBalanceChangeReasonsExtBalanceBalanceChangeReasonsGetQueryOptions()),
      queryClient.query(
        getStudentRewardProgressStudentStudentIdRewardProgressGetQueryOptions({
          path: { student_id: profile.id },
        }),
      ),
      queryClient
        .query(
          getStudentAchievementProgressStudentStudentIdAchievementsGetQueryOptions({
            path: { student_id: profile.id },
          }),
        )
        .catch(() => undefined),
      queryClient
        .query(getStudentRewardCategoriesQueryOptions(queryClient, profile))
        .catch(() => undefined),
      queryClient.infiniteQuery(getWeeklyLeaderboardQueryOptions(3)).catch(() => undefined),
      queryClient.query(getWeeklyLeaderboardRankQueryOptions(profile.id)).catch(() => undefined),
    ])
  },
  onEnter: () => {
    writeExpiringStorage(LAST_LOG_ON_STORAGE_KEY, Date.now(), STORAGE_YEAR_TTL_IN_MS)
  },
  component: StudentPage,
})
