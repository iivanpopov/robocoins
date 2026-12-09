import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'

import { useGetStudentByIdStudentStudentIdGet } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { useDisclosure } from '#/hooks/use-disclosure'
import { useForm } from '#/hooks/use-form'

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

  const form = useForm({
    initialValues: { confirmation: '' },
    schema: DeleteStudentStateSchema,
    shouldValidateOnChange: true,
  })

  const handleSubmit = form.handleSubmit((values) => {
    if (!studentQuery.data || isDeletedLocally) return
    if (values.confirmation !== studentQuery.data.name) {
      form.setError('confirmation', 'mismatch')
      return
    }
    dialog.open()
  })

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
    form.reset()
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

  const confirmation = form.values.confirmation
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
    features: { form },
  }
}
