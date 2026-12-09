import { useNavigate, useParams } from '@tanstack/react-router'
import type { SyntheticEvent } from 'react'
import { useState } from 'react'
import * as v from 'valibot'

import { useGetStudentByIdStudentStudentIdGet } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { useDisclosure } from '#/hooks/use-disclosure'
import { useField } from '#/hooks/use-field'

import { DeleteStudentStateSchema } from '../../-schemas/schemas'

export const useStudentDeletePage = () => {
  const navigate = useNavigate()
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/people/students/$studentId/delete/',
  })

  const studentId = params.studentId

  const dialog = useDisclosure()
  const [isDeletedLocally, setIsDeletedLocally] = useState(false)

  const studentQuery = useGetStudentByIdStudentStudentIdGet(
    {
      path: { student_id: studentId },
    },
    { query: { throwOnError: true } },
  )

  const confirmationField = useField('', {
    schema: v.pipe(
      v.string('invalid'),
      v.trim(),
      v.check((value) => v.is(DeleteStudentStateSchema.entries.confirmation, value), 'invalid'),
      v.check(() => !!studentQuery.data, 'unavailable'),
      v.check((value) => value === studentQuery.data?.name, 'mismatch'),
    ),
    onSubmit: (value) => {
      if (!studentQuery.data || isDeletedLocally) return
      if (value.trim() !== studentQuery.data.name) return
      dialog.open()
    },
  })

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!studentQuery.data || isDeletedLocally) return
    void confirmationField.handleSubmit()
  }

  const handleDialogOpenChange = (isOpen: boolean) => {
    if (isDeletedLocally) return
    dialog.toggle(isOpen)
  }

  const handleConfirmDelete = () => {
    if (!studentQuery.data || isDeletedLocally) return
    dialog.close()
    setIsDeletedLocally(true)
  }

  const handleResetResult = () => {
    confirmationField.reset()
    setIsDeletedLocally(false)
  }

  const handleRetry = () => {
    if (studentQuery.isFetching) return
    void studentQuery.refetch()
  }

  const handleBack = () => {
    void navigate({
      to: '/admin/people/students/$studentId',
      params: { studentId },
    })
  }

  const confirmation = confirmationField.value
  const student = studentQuery.data ?? null
  const canConfirm = !!student && !!confirmation.trim() && confirmation.trim() === student.name

  return {
    state: {
      studentId,
      student,
      confirmation,
      canConfirm,
      isDialogOpen: dialog.isOpen,
      isDeletedLocally,
      isPending: studentQuery.isPending,
      isError: studentQuery.isError,
      isFetching: studentQuery.isFetching,
    },
    queries: { student: studentQuery },
    functions: {
      handleSubmit,
      handleDialogOpenChange,
      handleConfirmDelete,
      handleResetResult,
      handleRetry,
      handleBack,
    },
    features: { confirmationField },
  }
}
