import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'

import { useAssignGroupStudentGroupIdGroupIdStudentPut } from '#/api/hooks/useAssignGroupStudentGroupIdGroupIdStudentPut'
import { getStudentByIdStudentStudentIdGetQueryOptions } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { useRemoveGroupStudentGroupIdGroupIdStudentStudentIdDelete } from '#/api/hooks/useRemoveGroupStudentGroupIdGroupIdStudentStudentIdDelete'
import { getHttpStatus } from '#/routes/-lib/request-error'

import { invalidateMembershipCaches } from '../-lib/invalidate-membership-caches'
import type {
  MembershipAdditionStatus,
  MembershipOperationInput,
  MembershipOperationMode,
  MembershipOperationResult,
  MembershipRemovalStatus,
  MembershipStudentCandidate,
} from '../-lib/membership'

type MembershipReadResult = 'member' | 'notMember' | 'unknown'

const createResult = (
  student: MembershipStudentCandidate,
  mode: MembershipOperationMode,
  previous?: MembershipOperationResult,
) => {
  if (previous) return { ...previous, studentName: student.name }

  let addition: MembershipAdditionStatus = 'pending'
  let removal: MembershipRemovalStatus = 'pending'

  if (mode === 'add') removal = 'notRequired'
  if (mode === 'remove') addition = 'notRequired'
  if (mode === 'transfer') removal = 'waiting'

  return {
    studentId: student.id,
    studentName: student.name,
    addition,
    removal,
    additionErrorStatus: null,
    removalErrorStatus: null,
  }
}

export const useMembershipOperations = () => {
  const [results, setResults] = useState<MembershipOperationResult[]>([])
  const [mode, setMode] = useState<MembershipOperationMode | null>(null)
  const [sourceGroupId, setSourceGroupId] = useState<number | null>(null)
  const [targetGroupId, setTargetGroupId] = useState<number | null>(null)
  const [isOperating, setIsOperating] = useState(false)
  const operationReference = useRef<MembershipOperationInput | null>(null)
  const isOperatingReference = useRef(false)

  const queryClient = useQueryClient()

  const assignStudentMutation = useAssignGroupStudentGroupIdGroupIdStudentPut({
    mutation: { retry: false },
  })
  const removeStudentMutation = useRemoveGroupStudentGroupIdGroupIdStudentStudentIdDelete({
    mutation: { retry: false },
  })

  const readMembership = async (
    studentId: number,
    groupId: number,
  ): Promise<MembershipReadResult> => {
    try {
      const student = await queryClient.query({
        ...getStudentByIdStudentStudentIdGetQueryOptions({ path: { student_id: studentId } }),
        staleTime: 0,
        retry: false,
      })
      if (student.group_ids.includes(groupId)) return 'member' as const
      return 'notMember' as const
    } catch {
      return 'unknown' as const
    }
  }

  const attemptAddition = async (
    student: MembershipStudentCandidate,
    targetGroupId: number,
    shouldReconcile: boolean,
  ) => {
    if (shouldReconcile) {
      const membership = await readMembership(student.id, targetGroupId)
      if (membership === 'member') {
        return { addition: 'skipped' as const, errorStatus: null }
      }
      if (membership === 'unknown') {
        return { addition: 'unknown' as const, errorStatus: null }
      }
    }

    try {
      await assignStudentMutation.mutateAsync({
        path: { group_id: targetGroupId },
        body: { student_id: student.id },
      })
      return { addition: 'added' as const, errorStatus: null }
    } catch (error) {
      const membership = await readMembership(student.id, targetGroupId)
      if (membership === 'member') return { addition: 'added' as const, errorStatus: null }
      if (membership === 'unknown') {
        return {
          addition: 'unknown' as const,
          errorStatus: getHttpStatus(error),
        }
      }
      return { addition: 'failed' as const, errorStatus: getHttpStatus(error) }
    }
  }

  const attemptRemoval = async (
    student: MembershipStudentCandidate,
    sourceGroupId: number,
    shouldReconcile: boolean,
  ) => {
    if (shouldReconcile) {
      const membership = await readMembership(student.id, sourceGroupId)
      if (membership === 'notMember') {
        return { removal: 'removed' as const, errorStatus: null }
      }
      if (membership === 'unknown') {
        return { removal: 'unknown' as const, errorStatus: null }
      }
    }

    try {
      await removeStudentMutation.mutateAsync({
        path: { group_id: sourceGroupId, student_id: student.id },
      })
      return { removal: 'removed' as const, errorStatus: null }
    } catch (error) {
      const membership = await readMembership(student.id, sourceGroupId)
      if (membership === 'notMember') return { removal: 'removed' as const, errorStatus: null }
      if (membership === 'unknown') {
        return {
          removal: 'unknown' as const,
          errorStatus: getHttpStatus(error),
        }
      }
      return { removal: 'failed' as const, errorStatus: getHttpStatus(error) }
    }
  }

  const execute = async (
    input: MembershipOperationInput,
    existingResults: MembershipOperationResult[],
    isRetry: boolean,
  ) => {
    if (isOperatingReference.current) return

    isOperatingReference.current = true
    const existingById = new Map(
      existingResults.map((result) => [result.studentId, result] as const),
    )
    const nextResults = input.students.map((student) =>
      createResult(student, input.mode, existingById.get(student.id)),
    )

    setResults(nextResults)
    setIsOperating(true)

    try {
      for (let index = 0; index < input.students.length; index += 1) {
        const student = input.students[index]
        let result = nextResults[index]
        if (!student || !result) continue

        if (
          input.mode !== 'remove' &&
          result.addition !== 'added' &&
          result.addition !== 'skipped'
        ) {
          result = { ...result, addition: 'pending', additionErrorStatus: null }
          nextResults[index] = result
          setResults([...nextResults])

          if (input.targetGroupId === null) {
            result = { ...result, addition: 'failed', additionErrorStatus: null }
          } else {
            const shouldReconcile = isRetry || student.groupIds.includes(input.targetGroupId)
            const outcome = await attemptAddition(student, input.targetGroupId, shouldReconcile)
            result = {
              ...result,
              addition: outcome.addition,
              additionErrorStatus: outcome.errorStatus,
            }
          }

          if (
            input.mode === 'transfer' &&
            result.addition !== 'added' &&
            result.addition !== 'skipped'
          ) {
            result = { ...result, removal: 'waiting' }
          }
          if (input.mode === 'add') result = { ...result, removal: 'notRequired' }

          nextResults[index] = result
          setResults([...nextResults])
        }

        const additionConfirmed =
          input.mode === 'remove' || result.addition === 'added' || result.addition === 'skipped'

        if (
          input.mode !== 'add' &&
          additionConfirmed &&
          result.removal !== 'removed' &&
          input.sourceGroupId !== null
        ) {
          result = { ...result, removal: 'pending', removalErrorStatus: null }
          nextResults[index] = result
          setResults([...nextResults])

          const outcome = await attemptRemoval(student, input.sourceGroupId, isRetry)
          result = {
            ...result,
            removal: outcome.removal,
            removalErrorStatus: outcome.errorStatus,
          }

          nextResults[index] = result
          setResults([...nextResults])
        }
      }
    } finally {
      await invalidateMembershipCaches(queryClient).catch(() => undefined)
      isOperatingReference.current = false
      setIsOperating(false)
    }
  }

  const handleRun = async (input: MembershipOperationInput) => {
    if (isOperatingReference.current) return

    operationReference.current = input
    setMode(input.mode)
    setSourceGroupId(input.sourceGroupId)
    setTargetGroupId(input.targetGroupId)
    assignStudentMutation.reset()
    removeStudentMutation.reset()

    await execute(input, [], false)
  }

  const handleRetryFailed = async () => {
    const input = operationReference.current
    if (!input || isOperatingReference.current) return

    await execute(input, results, true)
  }

  const handleReset = () => {
    if (isOperatingReference.current) return

    operationReference.current = null
    setResults([])
    setMode(null)
    setSourceGroupId(null)
    setTargetGroupId(null)
    assignStudentMutation.reset()
    removeStudentMutation.reset()
  }

  return {
    state: {
      results,
      mode,
      sourceGroupId,
      targetGroupId,
      isOperating,
    },
    mutations: {
      assignStudent: assignStudentMutation,
      removeStudent: removeStudentMutation,
    },
    functions: { handleRun, handleRetryFailed, handleReset },
  }
}
