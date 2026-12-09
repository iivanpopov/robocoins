import { useParams } from '@tanstack/react-router'
import type { ChangeEvent } from 'react'
import { useState } from 'react'

import { useDisclosure } from '#/hooks/use-disclosure'
import { useForm } from '#/hooks/use-form'
import { isNotFoundError } from '#/routes/-lib/request-error'

import { DeleteGroupConfirmationSchema } from '../-schemas/delete-group-confirmation'
import { useGroupRecord } from '../../-hooks/use-group-record'

export const useGroupDeletePage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/groups/$groupId/delete/',
  })

  const groupId = params.groupId

  const dialog = useDisclosure()
  const [isDeletedLocally, setIsDeletedLocally] = useState(false)

  const groupData = useGroupRecord(groupId)

  const form = useForm({
    initialValues: { confirmation: '' },
    schema: DeleteGroupConfirmationSchema,
    shouldValidateOnChange: true,
  })

  const isNotFound = isNotFoundError(groupData.groupQuery.error)

  const error = !isNotFound && groupData.groupQuery.isError ? groupData.groupQuery.error : null

  const handleConfirmationChange = (event: ChangeEvent<HTMLInputElement>) => {
    form.handleChange('confirmation', event.target.value)
  }

  const handleSubmit = form.handleSubmit((values) => {
    if (!groupData.group || isDeletedLocally) return
    if (values.confirmation !== groupData.group.name) {
      form.setError('confirmation', 'mismatch')
      return
    }
    dialog.open()
  })

  const handleConfirmDelete = () => {
    if (isDeletedLocally) return
    dialog.close()
    setIsDeletedLocally(true)
  }

  const handleRetry = () => {
    if (groupData.groupQuery.isFetching) return
    void groupData.groupQuery.refetch()
  }

  return {
    state: {
      groupId,
      group: groupData.group,
      isDialogOpen: dialog.isOpen,
      isDeletedLocally,
      error,
      isNotFound,
      isPending: groupData.groupQuery.isPending,
      isFetching: groupData.groupQuery.isFetching,
    },
    functions: {
      handleConfirmationChange,
      handleSubmit,
      handleDialogOpenChange: dialog.toggle,
      handleConfirmDelete,
      handleRetry,
    },
    features: { form },
  }
}
