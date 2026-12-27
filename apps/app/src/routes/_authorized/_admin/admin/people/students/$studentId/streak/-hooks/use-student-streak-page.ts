import { useQueryClient } from "@tanstack/react-query"
import { useParams } from "@tanstack/react-router"
import { useEffect, useEffectEvent, useRef, useState } from "react"

import type { StreakResponse } from "#/api/types"
import { useEndStudentStreakStudentStudentIdStreakEndPost } from "#/api/hooks/useEndStudentStreakStudentStudentIdStreakEndPost"
import {
  getStudentLongestStreakStudentStudentIdLongestStreakGetQueryKey,
  useGetStudentLongestStreakStudentStudentIdLongestStreakGet,
} from "#/api/hooks/useGetStudentLongestStreakStudentStudentIdLongestStreakGet"
import {
  getStudentStreakStudentStudentIdStreakGetQueryKey,
  useGetStudentStreakStudentStudentIdStreakGet,
} from "#/api/hooks/useGetStudentStreakStudentStudentIdStreakGet"
import { useStartStudentStreakStudentStudentIdStreakStartPost } from "#/api/hooks/useStartStudentStreakStudentStudentIdStreakStartPost"
import { useUpdateStudentStreakStudentStudentIdStreakPatch } from "#/api/hooks/useUpdateStudentStreakStudentStudentIdStreakPatch"
import { useDisclosure } from "#/hooks/use-disclosure"
import { useForm } from "#/hooks/use-form"
import { isNotFoundError } from "#/routes/-lib/request-error"
import { hasStreakData, isStreakActive } from "#/routes/_authorized/-lib/get-streak-days"

import type { StreakActionResult } from "../-lib/parse-streak-days"
import { StreakDaysFormSchema } from "../-schemas"

export const useStudentStreakPage = () => {
  const params = useParams({
    from: "/_authorized/_admin/admin/people/students/$studentId/streak/",
  })

  const [result, setResult] = useState<StreakActionResult | null>(null)
  const endDialog = useDisclosure()
  const syncedStreakKeyRef = useRef<string | null>(null)

  const queryClient = useQueryClient()
  const currentQueryKey = getStudentStreakStudentStudentIdStreakGetQueryKey({
    path: { student_id: params.studentId },
  })
  const longestQueryKey = getStudentLongestStreakStudentStudentIdLongestStreakGetQueryKey({
    path: { student_id: params.studentId },
  })

  const currentQuery = useGetStudentStreakStudentStudentIdStreakGet(
    { path: { student_id: params.studentId } },
    {
      query: {
        throwOnError: (error) => !isNotFoundError(error),
        retry: false,
        meta: { expectedErrorStatuses: [404] },
      },
    },
  )
  const longestQuery = useGetStudentLongestStreakStudentStudentIdLongestStreakGet(
    { path: { student_id: params.studentId } },
    { query: { throwOnError: true, retry: false } },
  )

  const startMutation = useStartStudentStreakStudentStudentIdStreakStartPost({
    mutation: {
      retry: false,
    },
  })
  const endMutation = useEndStudentStreakStudentStudentIdStreakEndPost({
    mutation: {
      retry: false,
    },
  })
  const updateMutation = useUpdateStudentStreakStudentStudentIdStreakPatch({
    mutation: {
      retry: false,
    },
  })

  const form = useForm({
    initialValues: { days: "" },
    schema: StreakDaysFormSchema,
    shouldValidateOnChange: true,
    onChange: () => {
      if (updateMutation.isError) updateMutation.reset()
    },
  })

  const handleResetDays = useEffectEvent((days: string) => {
    form.reset({ days })
  })

  useEffect(() => {
    const streak = currentQuery.data
    if (!hasStreakData(streak) || isNotFoundError(currentQuery.error)) {
      syncedStreakKeyRef.current = null
      handleResetDays("")
      return
    }
    const streakKey = streak.id !== null && streak.id !== undefined ? String(streak.id) : "active"
    if (syncedStreakKeyRef.current === streakKey) return
    syncedStreakKeyRef.current = streakKey
    handleResetDays(String(streak.days ?? 0))
  }, [currentQuery.data, currentQuery.error])

  const clearOtherActionErrors = (action: "start" | "end" | "update") => {
    if (action !== "start" && startMutation.isError) startMutation.reset()
    if (action !== "end" && endMutation.isError) endMutation.reset()
    if (action !== "update" && updateMutation.isError) updateMutation.reset()
  }

  const handleStart = async () => {
    if (startMutation.isPending || endMutation.isPending || updateMutation.isPending) return
    if (isActive) return

    clearOtherActionErrors("start")
    setResult(null)
    try {
      const streak = await startMutation.mutateAsync({ path: { student_id: params.studentId } })
      queryClient.setQueryData<StreakResponse>(currentQueryKey, streak)
      setResult("started")
      await queryClient.invalidateQueries({ queryKey: longestQueryKey }).catch(() => {})
    } catch {}
  }

  const handleEndOpenChange = (isOpen: boolean) => {
    endDialog.toggle(isOpen)
  }

  const handleOpenEnd = () => {
    if (!isActive || startMutation.isPending || endMutation.isPending) return
    if (updateMutation.isPending) return

    setResult(null)
    endDialog.open()
  }

  const handleConfirmEnd = async () => {
    endDialog.close()
    if (!isActive || startMutation.isPending || endMutation.isPending) return
    if (updateMutation.isPending) return

    clearOtherActionErrors("end")
    setResult(null)
    try {
      const streak = await endMutation.mutateAsync({ path: { student_id: params.studentId } })
      queryClient.setQueryData<StreakResponse>(currentQueryKey, streak)
      setResult("ended")
      await queryClient.invalidateQueries({ queryKey: longestQueryKey }).catch(() => {})
    } catch {}
  }

  const handleUpdateSubmit = form.handleSubmit(async (values) => {
    if (!isActive || isBusy) return
    clearOtherActionErrors("update")
    setResult(null)

    try {
      const streak = await updateMutation.mutateAsync({
        path: { student_id: params.studentId },
        body: { days: values.days },
      })
      queryClient.setQueryData<StreakResponse>(currentQueryKey, streak)
      form.reset({ days: String(streak.days ?? 0) })
      setResult("updated")
      await queryClient.invalidateQueries({ queryKey: longestQueryKey }).catch(() => {})
    } catch {}
  })

  const isFormSubmitting = updateMutation.isPending
  const isCurrentMissing =
    isNotFoundError(currentQuery.error) ||
    (currentQuery.isSuccess && !hasStreakData(currentQuery.data))
  const currentStreak = isCurrentMissing ? null : (currentQuery.data ?? null)
  const isActive = isStreakActive(currentStreak)
  const isBusy = startMutation.isPending || endMutation.isPending || updateMutation.isPending
  const actionError = startMutation.error ?? endMutation.error ?? updateMutation.error ?? null

  return {
    state: {
      studentId: params.studentId,
      currentStreak,
      longestDays: longestQuery.data?.days ?? 0,
      isActive,
      isCurrentMissing,
      result,
      isEndOpen: endDialog.isOpen,
      isPending: currentQuery.isPending || longestQuery.isPending,
      isBusy,
      isFormSubmitting,
      actionError,
    },
    queries: {
      current: currentQuery,
      longest: longestQuery,
    },
    mutations: {
      start: startMutation,
      end: endMutation,
      update: updateMutation,
    },
    functions: {
      handleStart,
      handleEndOpenChange,
      handleOpenEnd,
      handleConfirmEnd,
      handleUpdateSubmit,
    },
    features: { form },
  }
}
