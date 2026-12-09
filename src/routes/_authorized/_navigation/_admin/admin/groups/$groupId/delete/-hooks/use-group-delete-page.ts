import { useParams } from '@tanstack/react-router'
import type { ChangeEvent, SyntheticEvent } from 'react'
import { useState } from 'react'

import { useDisclosure } from '#/hooks/use-disclosure'
import { useField } from '#/hooks/use-field'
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

  const confirmationField = useField('', {
    schema: DeleteGroupConfirmationSchema(groupData.group?.name),
    onSubmit: dialog.open,
  })

  const isNotFound = isNotFoundError(groupData.groupQuery.error)

  const error = !isNotFound && groupData.groupQuery.isError ? groupData.groupQuery.error : null

  const handleConfirmationChange = (event: ChangeEvent<HTMLInputElement>) => {
    confirmationField.handleChange(event.target.value)
  }

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!groupData.group || isDeletedLocally) return
    void confirmationField.handleSubmit()
  }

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
    features: { confirmationField },
  }
}
