import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate, useRouteContext } from "@tanstack/react-router"
import { useState } from "react"

import type { StudentProfileResponse } from "#/api/types"
import type { Avatar as AvatarName } from "#/routes/-constants"
import { useGetStudentByIdStudentStudentIdGet } from "#/api/hooks/useGetStudentByIdStudentStudentIdGet"
import { useGetStudentRewardProgressStudentStudentIdRewardProgressGet } from "#/api/hooks/useGetStudentRewardProgressStudentStudentIdRewardProgressGet"
import { useGetStudentTransactionHistoryStudentStudentIdTransactionsGet } from "#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet"
import { getKyivDate } from "#/lib/date"
import { compareTransactionsByNewest } from "#/routes/-features/transactions"

import {
  DAY_DURATION_IN_MS,
  GREETING_PAIRS,
  HISTORY_MINIMUM_TRANSACTIONS,
  HISTORY_TRANSACTION_FETCH_LIMIT,
} from "../-constants"
import { getSignedAmount } from "../-lib/get-signed-amount"
import {
  getStudentRewardCategoriesQueryOptions,
  isRewardEligible,
} from "../-lib/reward-eligibility"
import { useGoalProgress } from "./use-goal-progress"

export const useStudentPage = () => {
  const navigate = useNavigate()
  const context = useRouteContext({ from: "/_authorized/_student/" })

  // oxlint-disable-next-line react/hook-use-state
  const [now] = useState(Date.now)
  // oxlint-disable-next-line react/hook-use-state
  const [greetingIndex] = useState(() => Math.floor(Math.random() * GREETING_PAIRS.length))

  const queryClient = useQueryClient()
  const sessionUser = context.user as StudentProfileResponse
  const studentQuery = useGetStudentByIdStudentStudentIdGet({
    path: { student_id: sessionUser.id },
  })
  const profile = studentQuery.data ?? sessionUser
  const historyQuery = useGetStudentTransactionHistoryStudentStudentIdTransactionsGet({
    path: { student_id: profile.id },
    query: { limit: HISTORY_TRANSACTION_FETCH_LIMIT },
  })
  const goalQuery = useGetStudentRewardProgressStudentStudentIdRewardProgressGet({
    path: { student_id: profile.id },
  })
  const categoriesQuery = useQuery(getStudentRewardCategoriesQueryOptions(queryClient, profile))
  const isGoalPending = goalQuery.isPending || categoriesQuery.isPending
  const isGoalError = goalQuery.isError || categoriesQuery.isError
  const goal =
    !isGoalPending &&
    !isGoalError &&
    goalQuery.data?.current_goal &&
    isRewardEligible(goalQuery.data.current_goal, categoriesQuery.data)
      ? goalQuery.data.current_goal
      : null
  const goalProgress = useGoalProgress(
    goal ? goalQuery.data : undefined,
    context.goalProgressSnapshot,
    !isGoalPending && !isGoalError,
  )

  const handleRetryHistory = () => {
    void historyQuery.refetch()
  }

  const handleChangeGoal = () => {
    void navigate({
      to: "/shop",
      search: { from: "goal" },
      viewTransition: { types: ["slide-forward"] },
    })
  }

  const handleRetryGoal = () => {
    void Promise.all([goalQuery.refetch(), categoriesQuery.refetch()])
  }

  const handleViewHistory = () => {
    void navigate({ to: "/history" })
  }

  const handleOpenProfile = () => {
    void navigate({ to: "/profile" })
  }

  const today = Date.parse(getKyivDate(now))
  const allTransactions = (historyQuery.data?.transactions ?? [])
    .toSorted(compareTransactionsByNewest)
    .map((transaction) => ({
      id: transaction.id,
      createdAt: transaction.created_at,
      date: getKyivDate(transaction.created_at),
      isDeposit: transaction.operation === "deposit",
      isNew: Date.parse(transaction.created_at) > context.lastLogOn - 5 * 60 * 1000,
      signedAmount: getSignedAmount(transaction),
      reason: transaction.reason,
    }))
  const recentTransactions = allTransactions.filter((transaction) => {
    const daysAgo = (today - Date.parse(transaction.date)) / DAY_DURATION_IN_MS
    return daysAgo === 0 || daysAgo === 1
  })
  const hasFullRecentWindow = recentTransactions.length >= HISTORY_MINIMUM_TRANSACTIONS
  const paddedTransactions = hasFullRecentWindow
    ? []
    : allTransactions
        .filter((transaction) => !recentTransactions.includes(transaction))
        .slice(0, HISTORY_MINIMUM_TRANSACTIONS - recentTransactions.length)
  const transactions = [...recentTransactions, ...paddedTransactions].toSorted(
    (transaction, otherTransaction) =>
      Date.parse(otherTransaction.createdAt) - Date.parse(transaction.createdAt),
  )

  const groups = Object.entries(
    Object.groupBy(transactions, (transaction) => transaction.date),
  ).map(([date, groupTransactions]) => ({
    date,
    transactions: groupTransactions ?? [],
  }))

  const goalCompleted = !!(goal && (goalQuery.data?.coins_remaining ?? 0) <= 0)
  const avatar = (profile.avatar as AvatarName | null) ?? null
  const avatarRing = profile.avatar_ring ?? null
  const greetingPair = GREETING_PAIRS[greetingIndex] ?? GREETING_PAIRS[0]

  return {
    state: {
      profile,
      avatar,
      avatarRing,
      groups,
      goal,
      goalCompleted,
      isGoalPending,
      isGoalError,
      isGoalFetching: goalQuery.isFetching || categoriesQuery.isFetching,
      goalProgressDisplay: Number.parseFloat(goalProgress.displayWidth),
      remainingBalance: Math.max(0, goalQuery.data?.coins_remaining ?? 0),
      greetingVariant: greetingPair.greeting,
      captionVariant: greetingPair.caption,
    },
    queries: { history: historyQuery },
    functions: {
      handleRetryHistory,
      handleChangeGoal,
      handleRetryGoal,
      handleViewHistory,
      handleOpenProfile,
    },
  }
}
