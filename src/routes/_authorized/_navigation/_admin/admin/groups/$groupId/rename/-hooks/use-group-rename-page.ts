import { useParams } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

import { useForm } from '#/hooks/use-form'
import { isNotFoundError } from '#/routes/-lib/request-error'

import { useGroupRecord } from '../../-hooks/use-group-record'
import { RenameGroupStateSchema } from '../../../-schemas/schemas'

export const useGroupRenamePage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/groups/$groupId/rename/',
  })

  const groupId = params.groupId

  const [renamedName, setRenamedName] = useState<string | null>(null)
  const syncedGroupIdReference = useRef<number | null>(null)

  const groupData = useGroupRecord(groupId)

  const form = useForm({
    initialValues: { name: groupData.group?.name ?? '' },
    schema: RenameGroupStateSchema,
    shouldValidateOnChange: true,
  })

  useEffect(() => {
    const group = groupData.group
    if (!group) return
    if (syncedGroupIdReference.current === group.id) return
    syncedGroupIdReference.current = group.id
    form.handleChange('name', group.name)
  }, [groupData.group, form.handleChange])

  const handleSubmit = form.handleSubmit((values) => {
    if (!groupData.group || renamedName) return
    setRenamedName(values.name.trim())
  })

  const handleRetry = () => {
    if (groupData.groupQuery.isFetching) return
    void groupData.groupQuery.refetch()
  }

  const name = form.values.name
  const isUnchanged = !!groupData.group && name.trim() === groupData.group.name
  const isNotFound = isNotFoundError(groupData.groupQuery.error)
  const error = !isNotFound && groupData.groupQuery.isError ? groupData.groupQuery.error : null

  return {
    state: {
      groupId,
      group: groupData.group,
      renamedName,
      isUnchanged,
      error,
      isNotFound,
      isPending: groupData.groupQuery.isPending,
      isError: !!error,
      isFetching: groupData.groupQuery.isFetching,
    },
    queries: { group: groupData.groupQuery },
    functions: { handleSubmit, handleRetry },
    features: { form },
  }
}
