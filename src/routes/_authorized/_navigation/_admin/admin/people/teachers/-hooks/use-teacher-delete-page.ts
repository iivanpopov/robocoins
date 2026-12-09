import { useParams } from '@tanstack/react-router'
import { useState } from 'react'

import { useDisclosure } from '#/hooks/use-disclosure'
import { useForm } from '#/hooks/use-form'

import { DeleteTeacherStateSchema } from '../-schemas/teacher-params'
import { useTeacherRecord } from './use-teacher-record'

export const useTeacherDeletePage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/people/teachers/$userId/delete/',
  })

  const teacherId = params.userId

  const dialog = useDisclosure()
  const [isDeletedLocally, setIsDeletedLocally] = useState(false)

  const teacherData = useTeacherRecord(teacherId)

  const form = useForm({
    initialValues: { confirmation: '' },
    schema: DeleteTeacherStateSchema,
    shouldValidateOnChange: true,
  })

  const handleSubmit = form.handleSubmit((values) => {
    if (!teacherData.state.isAvailable || isDeletedLocally) return
    if (values.confirmation !== teacherData.state.name) {
      form.setError('confirmation', 'mismatch')
      return
    }
    dialog.open()
  })

  const handleDialogOpenChange = (isOpen: boolean) => {
    dialog.toggle(isOpen)
  }

  const handleConfirmDelete = () => {
    if (!teacherData.state.isAvailable || isDeletedLocally) return
    dialog.close()
    setIsDeletedLocally(true)
  }

  const confirmation = form.values.confirmation

  return {
    state: {
      ...teacherData.state,
      confirmation,
      isDialogOpen: dialog.isOpen,
      isDeletedLocally,
    },
    queries: teacherData.queries,
    functions: {
      handleSubmit,
      handleDialogOpenChange,
      handleConfirmDelete,
      handleRetry: teacherData.functions.handleRetry,
    },
    features: { form },
  }
}
