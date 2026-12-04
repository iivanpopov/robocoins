import { useTranslate } from '@kanjou/react'
import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'

import { changeStudentBalanceStudentStudentIdBalanceTransactionsPost } from '#/api/clients/changeStudentBalanceStudentStudentIdBalanceTransactionsPost'
import { useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost } from '#/api/hooks/useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost'
import { useGetAllStudentsStudentGet } from '#/api/hooks/useGetAllStudentsStudentGet'
import { useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { getStudentBalanceByIdStudentStudentIdBalanceGetQueryOptions } from '#/api/hooks/useGetStudentBalanceByIdStudentStudentIdBalanceGet'
import {
  BalanceChangeType,
  type BalanceChangeReasonsKey,
  type BalanceChangeTypeKey,
} from '#/api/types'
import { UKRAINIAN_LOCALE } from '#/routes/-constants'
import { getStudentTransactionsQueryOptions } from '#/routes/_authorized/_navigation/_admin/admin/-lib'
import { invalidateStudentsBalanceCaches } from '#/routes/_authorized/_navigation/_admin/admin/-lib'
import { getApiErrorKind, runWithTimeout } from '#/routes/_authorized/_navigation/_admin/admin/-lib'

import { OperationBatchKind } from '../-constants'
import type { OperationBatchSnapshot, PendingOperation, StudentOperationResult } from '../-lib'
import { getFinancialFailureOutcome } from '../-lib'

export const useOperationsPage = () => {
  const [query, setQuery] = useState('')
  const [direction, setDirection] = useState<BalanceChangeTypeKey>(BalanceChangeType.Reward)
  const [selectedReasons, setSelectedReasons] = useState<BalanceChangeReasonsKey[]>([])
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [pendingOperation, setPendingOperation] = useState<PendingOperation | null>(null)
  const [batchSnapshot, setBatchSnapshot] = useState<OperationBatchSnapshot | null>(null)
  const [results, setResults] = useState<StudentOperationResult[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [refreshError, setRefreshError] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const isRunningReference = useRef(false)

  const t = useTranslate()
  const queryClient = useQueryClient()

  const studentsQuery = useGetAllStudentsStudentGet()
  const reasonsQuery = useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet()

  const changeBalanceMutation = useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost({
    mutation: {
      retry: false,
      mutationFn: (variables) =>
        runWithTimeout((signal) =>
          changeStudentBalanceStudentStudentIdBalanceTransactionsPost({
            ...variables,
            signal,
          }).unwrap(),
        ),
    },
  })

  const handleQueryChange = (value: string) => {
    setQuery(value)
  }

  const handleDirectionChange = (nextDirection: BalanceChangeTypeKey) => {
    if (isRunningReference.current || isRunning) return

    setDirection(nextDirection)
    setSelectedReasons([])
    setPendingOperation(null)
  }

  const handleReasonToggle = (reason: BalanceChangeReasonsKey) => {
    if (isRunningReference.current || isRunning) return

    setSelectedReasons((currentReasons) => {
      if (currentReasons.includes(reason)) {
        return currentReasons.filter((currentReason) => currentReason !== reason)
      }
      return [...currentReasons, reason]
    })
  }

  const handleStudentToggle = (studentId: number, isSelected: boolean) => {
    if (isRunningReference.current || isRunning) return

    setSelectedIds((currentIds) => {
      if (isSelected) {
        if (currentIds.includes(studentId)) return currentIds
        return [...currentIds, studentId]
      }
      return currentIds.filter((currentId) => currentId !== studentId)
    })
  }

  const handleSelectFiltered = () => {
    if (isRunningReference.current || isRunning) return

    setSelectedIds((currentIds) => {
      const nextIds = new Set(currentIds)
      filteredStudents.forEach((student) => nextIds.add(student.id))
      return Array.from(nextIds)
    })
  }

  const handleClearSelection = () => {
    if (isRunningReference.current || isRunning) return
    setSelectedIds([])
  }

  const handleRetryStudents = () => {
    if (studentsQuery.isFetching) return
    void studentsQuery.refetch()
  }

  const handleRetryReasons = () => {
    if (reasonsQuery.isFetching) return
    void reasonsQuery.refetch()
  }

  const handleRequestSubmit = () => {
    if (isRunningReference.current || isRunning || hasUnresolvedUnknown) return

    const studentIds = selectedStudents.map((student) => student.id)
    if (!studentIds.length || !selectedReasons.length) return

    setPendingOperation({
      kind: OperationBatchKind.Initial,
      studentIds,
      direction,
      reasons: [...selectedReasons],
    })
  }

  const handleRequestRetry = () => {
    if (isRunningReference.current || isRunning || !batchSnapshot) return

    const studentIds = results
      .filter((result) => result.status === 'failure' && result.isRetryable)
      .map((result) => result.studentId)
    if (!studentIds.length) return

    setPendingOperation({
      kind: OperationBatchKind.Retry,
      studentIds,
      direction: batchSnapshot.direction,
      reasons: [...batchSnapshot.reasons],
    })
  }

  const handleConfirmOpenChange = (isOpen: boolean) => {
    if (isOpen || isRunningReference.current || isRunning) return
    setPendingOperation(null)
  }

  const handleConfirm = () => {
    if (
      !pendingOperation ||
      !pendingOperation.studentIds.length ||
      isRunningReference.current ||
      isRunning
    ) {
      return
    }

    const operation = pendingOperation
    setPendingOperation(null)
    void runBatch(operation.studentIds, operation.kind, {
      direction: operation.direction,
      reasons: operation.reasons,
    })
  }

  const handleCheckHistory = async (studentId: number) => {
    const result = results.find((currentResult) => currentResult.studentId === studentId)
    if (!result || result.historyCheck === 'checking' || result.historyCheck === 'checked') return

    updateResult(studentId, { historyCheck: 'checking', isHistoryAcknowledged: false })

    try {
      const [balance] = await Promise.all([
        queryClient.query({
          ...getStudentBalanceByIdStudentStudentIdBalanceGetQueryOptions({
            path: { student_id: studentId },
          }),
          staleTime: 0,
        }),
        queryClient.infiniteQuery({
          ...getStudentTransactionsQueryOptions(studentId),
          staleTime: 0,
        }),
      ])

      updateResult(studentId, {
        historyCheck: 'checked',
        isHistoryAcknowledged: false,
        balance: balance.balance,
      })
    } catch {
      updateResult(studentId, { historyCheck: 'error', isHistoryAcknowledged: false })
    }
  }

  const handleAcknowledgeUnknownResults = () => {
    setResults((currentResults) =>
      currentResults.map((result) => {
        if (result.status !== 'unknown' || result.historyCheck !== 'checked') return result
        return { ...result, isHistoryAcknowledged: true }
      }),
    )
  }

  const handleRefreshData = async () => {
    if (isRefreshing) return

    setIsRefreshing(true)
    try {
      const studentIds = results
        .filter((result) => result.status === 'success')
        .map((result) => result.studentId)
      await invalidateStudentsBalanceCaches(queryClient, studentIds, {
        shouldThrowOnError: true,
        shouldCancelRefetch: false,
      })
      setRefreshError(false)
    } catch {
      setRefreshError(true)
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleLogin = () => {
    window.location.assign('/login')
  }

  const runBatch = async (
    studentIds: number[],
    kind: PendingOperation['kind'],
    snapshot: OperationBatchSnapshot,
  ) => {
    if (
      isRunningReference.current ||
      !studentIds.length ||
      !snapshot.reasons.length ||
      (kind === OperationBatchKind.Initial && hasUnresolvedUnknown)
    ) {
      return
    }

    isRunningReference.current = true
    setIsRunning(true)
    setRefreshError(false)

    const reasons = [...snapshot.reasons]
    const studentNames = new Map(students.map((student) => [student.id, student.name] as const))

    if (kind === OperationBatchKind.Initial) {
      setBatchSnapshot(snapshot)
      setResults(
        studentIds.map((studentId) =>
          createPendingResult(
            studentId,
            studentNames.get(studentId) ??
              t('admin.operations.student-fallback', { id: studentId }),
          ),
        ),
      )
    } else {
      setResults((currentResults) =>
        currentResults.map((result) => {
          if (!studentIds.includes(result.studentId)) return result
          return {
            ...result,
            status: 'pending',
            balance: null,
            transactionAmount: null,
            errorKind: null,
            errorMessage: null,
            isRetryable: false,
            historyCheck: 'idle',
            isHistoryAcknowledged: false,
          }
        }),
      )
    }

    const successfulIds: number[] = []

    for (const studentId of studentIds) {
      try {
        const response = await changeBalanceMutation.mutateAsync({
          path: { student_id: studentId },
          body: { reason: reasons },
        })
        successfulIds.push(studentId)
        updateResult(studentId, {
          status: 'success',
          balance: response.balance,
          transactionAmount:
            response.transaction.operation === 'deposit'
              ? response.transaction.amount
              : -response.transaction.amount,
          errorKind: null,
          errorMessage: null,
          isRetryable: false,
          historyCheck: 'idle',
          isHistoryAcknowledged: false,
        })
      } catch (error) {
        const outcome = getFinancialFailureOutcome(error)
        updateResult(studentId, {
          status: outcome.isUnknown ? 'unknown' : 'failure',
          balance: null,
          transactionAmount: null,
          errorKind: outcome.errorKind,
          errorMessage: outcome.errorMessage,
          isRetryable: outcome.isRetryable,
          historyCheck: 'idle',
          isHistoryAcknowledged: false,
        })
      }
    }

    if (kind === OperationBatchKind.Initial) setSelectedIds([])

    isRunningReference.current = false
    setIsRunning(false)

    if (successfulIds.length) {
      try {
        await invalidateStudentsBalanceCaches(queryClient, successfulIds, {
          shouldThrowOnError: true,
          shouldCancelRefetch: false,
        })
        setRefreshError(false)
      } catch {
        setRefreshError(true)
      }
    }
  }

  const updateResult = (studentId: number, patch: Partial<StudentOperationResult>) => {
    setResults((currentResults) =>
      currentResults.map((result) =>
        result.studentId === studentId ? { ...result, ...patch } : result,
      ),
    )
  }

  const students = (studentsQuery.data ?? []).toSorted((first, second) =>
    first.name.localeCompare(second.name, UKRAINIAN_LOCALE),
  )
  const normalizedQuery = query.trim().toLocaleLowerCase(UKRAINIAN_LOCALE)
  const filteredStudents = students.filter((student) => {
    if (!normalizedQuery) return true
    return student.name.toLocaleLowerCase(UKRAINIAN_LOCALE).includes(normalizedQuery)
  })
  const selectedStudents = students.filter((student) => selectedIds.includes(student.id))
  const selectedVisibleCount = filteredStudents.filter((student) =>
    selectedIds.includes(student.id),
  ).length
  const reasons = (reasonsQuery.data?.reasons ?? [])
    .filter((reason) => reason.type === direction)
    .map((reason) => reason.reason)
  const successCount = results.filter((result) => result.status === 'success').length
  const failureCount = results.filter((result) => result.status === 'failure').length
  const unknownCount = results.filter((result) => result.status === 'unknown').length
  const retryableCount = results.filter(
    (result) => result.status === 'failure' && result.isRetryable,
  ).length
  const unacknowledgedUnknownResults = results.filter(
    (result) => result.status === 'unknown' && !result.isHistoryAcknowledged,
  )
  const hasUnresolvedUnknown = !!unacknowledgedUnknownResults.length
  const canAcknowledgeUnknown =
    !!unacknowledgedUnknownResults.length &&
    unacknowledgedUnknownResults.every((result) => result.historyCheck === 'checked')
  const pendingCount = results.filter((result) => result.status === 'pending').length
  const studentsErrorKind = studentsQuery.error ? getApiErrorKind(studentsQuery.error) : null
  const reasonsErrorKind = reasonsQuery.error ? getApiErrorKind(reasonsQuery.error) : null

  return {
    state: {
      query,
      direction,
      selectedReasons,
      selectedIds,
      selectedCount: selectedStudents.length,
      selectedVisibleCount,
      filteredStudents,
      students,
      foundCount: filteredStudents.length,
      totalCount: students.length,
      reasons,
      results,
      batchSnapshot,
      pendingOperation,
      successCount,
      failureCount,
      unknownCount,
      retryableCount,
      pendingCount,
      hasUnresolvedUnknown,
      canAcknowledgeUnknown,
      isRunning,
      refreshError,
      isRefreshing,
      studentsIsPending: studentsQuery.isPending,
      studentsIsError: studentsQuery.isError,
      studentsErrorKind,
      studentsIsFetching: studentsQuery.isFetching,
      reasonsIsPending: reasonsQuery.isPending,
      reasonsIsError: reasonsQuery.isError,
      reasonsErrorKind,
      reasonsIsFetching: reasonsQuery.isFetching,
    },
    queries: { students: studentsQuery, reasons: reasonsQuery },
    mutations: { changeBalance: changeBalanceMutation },
    functions: {
      handleQueryChange,
      handleDirectionChange,
      handleReasonToggle,
      handleStudentToggle,
      handleSelectFiltered,
      handleClearSelection,
      handleRetryStudents,
      handleRetryReasons,
      handleRequestSubmit,
      handleRequestRetry,
      handleConfirmOpenChange,
      handleConfirm,
      handleCheckHistory,
      handleAcknowledgeUnknownResults,
      handleRefreshData,
      handleLogin,
    },
  }
}

const createPendingResult = (studentId: number, studentName: string): StudentOperationResult => {
  return {
    studentId,
    studentName,
    status: 'pending',
    balance: null,
    transactionAmount: null,
    errorKind: null,
    errorMessage: null,
    isRetryable: false,
    historyCheck: 'idle',
    isHistoryAcknowledged: false,
  }
}
