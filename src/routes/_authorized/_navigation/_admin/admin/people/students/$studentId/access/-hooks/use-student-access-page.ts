import { useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'

import { useGetStudentByIdStudentStudentIdGet } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { useRegenarateStudentAccessCodeStudentStudentIdAccessCodePatch } from '#/api/hooks/useRegenarateStudentAccessCodeStudentStudentIdAccessCodePatch'
import {
  showStudentCredentialsStudentStudentIdCredentialsGetQueryKey,
  useShowStudentCredentialsStudentStudentIdCredentialsGet,
} from '#/api/hooks/useShowStudentCredentialsStudentStudentIdCredentialsGet'
import { useDisclosure } from '#/hooks/use-disclosure'

import { useCopyAccessCode } from '../../../-hooks/use-copy-access-code'

export const useStudentAccessPage = () => {
  const navigate = useNavigate()
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/people/students/$studentId/access/',
  })

  const studentId = params.studentId

  const resetDialog = useDisclosure()
  const revokeDialog = useDisclosure()
  const [isRevokedLocally, setIsRevokedLocally] = useState(false)

  const queryClient = useQueryClient()

  const studentQuery = useGetStudentByIdStudentStudentIdGet(
    {
      path: { student_id: studentId },
    },
    { query: { throwOnError: true } },
  )

  const credentialsQuery = useShowStudentCredentialsStudentStudentIdCredentialsGet(
    { path: { student_id: studentId } },
    {
      query: {
        retry: false,
        staleTime: 0,
        meta: { expectedErrorStatuses: [403, 422] },
      },
    },
  )

  const resetMutation = useRegenarateStudentAccessCodeStudentStudentIdAccessCodePatch({
    mutation: {
      retry: false,
      meta: { expectedErrorStatuses: [403, 422] },
    },
  })

  const code = resetMutation.data?.access_code ?? credentialsQuery.data?.access_code ?? ''
  const clipboard = useCopyAccessCode(code)

  const handleBack = () => {
    void navigate({
      to: '/admin/people/students/$studentId',
      params: { studentId },
    })
  }

  const handleRetryStudent = () => {
    if (studentQuery.isFetching) return
    void studentQuery.refetch()
  }

  const handleRetryCredentials = () => {
    if (credentialsQuery.isFetching) return
    void credentialsQuery.refetch()
  }

  const handleOpenResetDialog = () => {
    if (resetMutation.isPending || !credentialsQuery.data) return
    resetMutation.reset()
    resetDialog.open()
  }

  const handleResetDialogOpenChange = (isOpen: boolean) => {
    if (resetMutation.isPending) return
    resetDialog.toggle(isOpen)
  }

  const handleConfirmReset = async () => {
    if (resetMutation.isPending || !studentQuery.data) return
    resetDialog.close()
    const path = { student_id: studentId }
    try {
      const data = await resetMutation.mutateAsync({ path })
      queryClient.setQueryData(
        showStudentCredentialsStudentStudentIdCredentialsGetQueryKey({ path }),
        data,
      )
    } catch {
      return
    }
  }

  const handleRetryReset = () => {
    if (resetMutation.isPending) return
    handleOpenResetDialog()
  }

  const handleOpenRevokeDialog = () => {
    if (!studentQuery.data) return
    revokeDialog.open()
  }

  const handleRevokeDialogOpenChange = (isOpen: boolean) => {
    revokeDialog.toggle(isOpen)
  }

  const handleConfirmRevoke = () => {
    if (!studentQuery.data) return
    revokeDialog.close()
    setIsRevokedLocally(true)
  }

  const handleResetRevokeResult = () => {
    setIsRevokedLocally(false)
  }

  const student = studentQuery.data ?? null
  const credentials = credentialsQuery.data ?? null

  return {
    state: {
      studentId,
      student,
      name: student?.name ?? credentials?.name ?? '',
      code,
      isResetDialogOpen: resetDialog.isOpen,
      isRevokeDialogOpen: revokeDialog.isOpen,
      isRevokedLocally,
      isPending: studentQuery.isPending,
      isError: studentQuery.isError,
      isFetching: studentQuery.isFetching,
      isCredentialsPending: credentialsQuery.isPending,
      isCredentialsError: credentialsQuery.isError,
      isCredentialsFetching: credentialsQuery.isFetching,
    },
    queries: { student: studentQuery, credentials: credentialsQuery },
    mutations: { reset: resetMutation },
    functions: {
      handleBack,
      handleRetryStudent,
      handleRetryCredentials,
      handleOpenResetDialog,
      handleResetDialogOpenChange,
      handleConfirmReset,
      handleRetryReset,
      handleOpenRevokeDialog,
      handleRevokeDialogOpenChange,
      handleConfirmRevoke,
      handleResetRevokeResult,
    },
    features: { clipboard },
  }
}
