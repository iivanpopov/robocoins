import { useQueryClient } from '@tanstack/react-query'
import { useNavigate, useRouter, useRouteContext } from '@tanstack/react-router'
import { useRef, useState, type ChangeEvent, type SyntheticEvent } from 'react'

import type { DailyTaskAnswer, DailyTaskResponse, StudentProfileResponse } from '#/api/types'

import { useAnswerDailyTaskDailyStudentIdDailyTaskAnswerPost } from '#/api/hooks/useAnswerDailyTaskDailyStudentIdDailyTaskAnswerPost'
import { getBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGetQueryKey } from '#/api/hooks/useGetBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGet'
import { getBalanceLeaderboardStudentLeaderboardBalanceGetQueryKey } from '#/api/hooks/useGetBalanceLeaderboardStudentLeaderboardBalanceGet'
import { getCurrentUserAuthMeGetQueryKey } from '#/api/hooks/useGetCurrentUserAuthMeGet'
import {
  getDailyTaskDailyStudentIdDailyTaskGetQueryKey,
  useGetDailyTaskDailyStudentIdDailyTaskGet,
} from '#/api/hooks/useGetDailyTaskDailyStudentIdDailyTaskGet'
import { getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey } from '#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet'
import { getStudentBalanceByIdStudentStudentIdBalanceGetQueryKey } from '#/api/hooks/useGetStudentBalanceByIdStudentStudentIdBalanceGet'
import { getStudentByIdStudentStudentIdGetQueryKey } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { getStudentRewardProgressStudentStudentIdRewardProgressGetQueryKey } from '#/api/hooks/useGetStudentRewardProgressStudentStudentIdRewardProgressGet'
import { getStudentStreakStudentStudentIdStreakGetQueryKey } from '#/api/hooks/useGetStudentStreakStudentStudentIdStreakGet'
import { getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey } from '#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet'

export const useDailyMissionPage = () => {
  const context = useRouteContext({ from: '/_authorized/daily-mission/' })
  const navigate = useNavigate()
  const router = useRouter()

  const [selection, setSelection] = useState<{
    taskId: number
    date: string
    value: string
  } | null>(null)
  const [isAnswerMissing, setIsAnswerMissing] = useState(false)
  const submissionLockRef = useRef(false)

  const queryClient = useQueryClient()
  const profile = context.user as StudentProfileResponse
  const path = { student_id: profile.id }
  const taskQuery = useGetDailyTaskDailyStudentIdDailyTaskGet(
    { path },
    {
      query: {
        throwOnError: true,
        retry: false,
        staleTime: 0,
        refetchOnMount: false,
      },
    },
  )
  const answerMutation = useAnswerDailyTaskDailyStudentIdDailyTaskAnswerPost({
    mutation: {
      retry: false,
    },
  })

  const handleSelectAnswer = (value: string) => {
    if (answerMutation.isPending || isCompleted || !task) return
    setSelection({ taskId: task.id, date: task.date, value })
    setIsAnswerMissing(false)
    if (!answerMutation.isError) answerMutation.reset()
  }

  const handleTextChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleSelectAnswer(event.target.value)
  }

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitDisabled || submissionLockRef.current) return
    const trimmedAnswer = answer.trim()
    if (!trimmedAnswer || trimmedAnswer.length > 200) {
      setIsAnswerMissing(true)
      return
    }
    setIsAnswerMissing(false)
    submissionLockRef.current = true
    const body: DailyTaskAnswer = { answer: trimmedAnswer }
    try {
      const result = await answerMutation.mutateAsync({ path, body })
      if (!result.correct) {
        await taskQuery.refetch()
        return
      }
      queryClient.setQueryData<DailyTaskResponse>(
        getDailyTaskDailyStudentIdDailyTaskGetQueryKey({ path }),
        (task) => task && { ...task, completed_at: result.completed_at, reward: result.reward },
      )
      await Promise.all(
        [
          getDailyTaskDailyStudentIdDailyTaskGetQueryKey({ path }),
          getStudentStreakStudentStudentIdStreakGetQueryKey({ path }),
          getStudentBalanceByIdStudentStudentIdBalanceGetQueryKey({ path }),
          getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey({ path }),
          getStudentByIdStudentStudentIdGetQueryKey({ path }),
          getStudentRewardProgressStudentStudentIdRewardProgressGetQueryKey({ path }),
          getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey({ path }),
          getBalanceLeaderboardStudentLeaderboardBalanceGetQueryKey(),
          getBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGetQueryKey({ path }),
          getCurrentUserAuthMeGetQueryKey(),
          ['session'],
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      )
      await router.invalidate()
    } catch {
      await taskQuery.refetch()
    } finally {
      submissionLockRef.current = false
    }
  }

  const handleHome = () => {
    void navigate({ to: '/' })
  }

  const handleRetry = async () => {
    const result = await taskQuery.refetch()
    if (result.isSuccess) answerMutation.reset()
  }

  const task = taskQuery.data
  const answer =
    selection?.taskId === task?.id && selection?.date === task?.date ? (selection?.value ?? '') : ''
  const isCompleted = !!(task?.completed_at || answerMutation.data?.correct)
  const options = task?.options ?? []
  const isSupported =
    task?.type === 'text' ||
    ((task?.type === 'multiple_choice' || task?.type === 'true_false') && !!options.length)
  const isSubmitDisabled =
    !task ||
    !isSupported ||
    isCompleted ||
    taskQuery.isFetching ||
    taskQuery.isError ||
    answerMutation.isPending ||
    answerMutation.isError

  return {
    state: { task, answer, options, isCompleted, isSupported, isAnswerMissing, isSubmitDisabled },
    queries: { task: taskQuery },
    mutations: { answer: answerMutation },
    functions: {
      handleSelectAnswer,
      handleTextChange,
      handleSubmit,
      handleHome,
      handleRetry,
    },
  }
}
