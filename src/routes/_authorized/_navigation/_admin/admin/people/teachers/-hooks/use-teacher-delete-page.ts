import { useParams } from '@tanstack/react-router'
import type { SyntheticEvent } from 'react'
import { useState } from 'react'
import * as v from 'valibot'

import { useDisclosure } from '#/hooks/use-disclosure'
import { useField } from '#/hooks/use-field'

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

  const confirmationField = useField('', {
    schema: v.pipe(
      v.string('invalid'),
      v.trim(),
      v.check((value) => v.is(DeleteTeacherStateSchema.entries.confirmation, value), 'invalid'),
      v.check(() => teacherData.state.isAvailable, 'unavailable'),
      v.check((value) => value === teacherData.state.name, 'mismatch'),
    ),
    onSubmit: (value) => {
      if (!teacherData.state.isAvailable || isDeletedLocally) return
      if (value.trim() !== teacherData.state.name) return
      dialog.open()
    },
  })

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!teacherData.state.isAvailable || isDeletedLocally) return
    void confirmationField.handleSubmit()
  }

  const handleDialogOpenChange = (isOpen: boolean) => {
    dialog.toggle(isOpen)
  }

  const handleConfirmDelete = () => {
    if (!teacherData.state.isAvailable || isDeletedLocally) return
    dialog.close()
    setIsDeletedLocally(true)
  }

  const confirmation = confirmationField.value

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
    features: { confirmationField },
  }
}
