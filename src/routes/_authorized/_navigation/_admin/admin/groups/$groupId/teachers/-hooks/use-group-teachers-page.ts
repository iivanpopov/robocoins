import { useQueryClient } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import type { SyntheticEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { useAssignGroupTeachersGroupIdGroupIdTeachersPut } from '#/api/hooks/useAssignGroupTeachersGroupIdGroupIdTeachersPut'
import { useField } from '#/hooks/use-field'

import { useGroupRecord } from '../../-hooks'
import { useTeacherOptions } from '../../../-hooks'
import { GroupTeacherAssignmentStateSchema } from '../../../-schemas'
import type { GroupErrorKey, TeacherOption } from '../../../-types'
import {
  getGroupErrorKey,
  getGroupErrorStatus,
  getTeacherAssignmentErrorKey,
  invalidateGroupCaches,
} from '../../../-utils'

export const useGroupTeachersPage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/groups/$groupId/teachers/',
  })

  const groupId = params.groupId

  const [savedTeacherIds, setSavedTeacherIds] = useState<number[] | null>(null)
  const syncedGroupIdReference = useRef<number | null>(null)

  const queryClient = useQueryClient()

  const groupData = useGroupRecord(groupId)
  const teacherOptions = useTeacherOptions()
  const assignTeachersMutation = useAssignGroupTeachersGroupIdGroupIdTeachersPut({
    mutation: {
      retry: false,
      onSuccess: async (_response, variables) => {
        setSavedTeacherIds(variables.body.teacher_ids ?? [])
        await invalidateGroupCaches(queryClient).catch(() => undefined)
      },
    },
  })

  const teachersField = useField<number[]>([], {
    schema: GroupTeacherAssignmentStateSchema.entries.teacherIds,
    onChange: () => assignTeachersMutation.reset(),
    onSubmit: (teacherIds) => {
      if (assignTeachersMutation.isPending || savedTeacherIds) return
      assignTeachersMutation.mutate({
        path: { group_id: groupId },
        body: { teacher_ids: teacherIds },
      })
    },
  })

  useEffect(() => {
    const group = groupData.group
    if (!group) return
    if (syncedGroupIdReference.current === group.id) return
    syncedGroupIdReference.current = group.id
    teachersField.setValue(group.teacher_ids ?? [])
  }, [groupData.group, teachersField])

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (assignTeachersMutation.isPending || savedTeacherIds) return
    void teachersField.handleSubmit()
  }

  const handleRetry = () => {
    if (groupData.groupQuery.isFetching) return
    void groupData.groupQuery.refetch()
  }

  const handleRetryTeachers = () => {
    if (teacherOptions.isFetching) return
    void teacherOptions.usersQuery.refetch()
  }

  const groupTeacherIds = groupData.group?.teacher_ids ?? []
  const missingTeacherOptions: TeacherOption[] = groupTeacherIds.flatMap((userId) => {
    if (teacherOptions.options.some((option) => option.userId === userId)) return []
    return [{ userId, name: null }]
  })
  const pickerOptions = [...missingTeacherOptions, ...teacherOptions.options]
  const teacherNameById = new Map(
    pickerOptions.map((option) => [option.userId, option.name] as const),
  )
  const savedTeacherNames = (savedTeacherIds ?? []).map(
    (userId) => teacherNameById.get(userId) ?? null,
  )

  const isNotFound = getGroupErrorStatus(groupData.groupQuery.error) === 404
  const hasReadError = (groupData.groupQuery.isError && !isNotFound) || teacherOptions.isError

  let errorKey: GroupErrorKey | null = null
  if (groupData.groupQuery.isError && !isNotFound) {
    errorKey = getGroupErrorKey(groupData.groupQuery.error, 'admin.groups.detail.error')
  }
  if (teacherOptions.isError) {
    errorKey = getGroupErrorKey(teacherOptions.usersQuery.error, 'admin.groups.teachers.read')
  }

  let mutationErrorKey: GroupErrorKey | null = null
  if (assignTeachersMutation.isError) {
    mutationErrorKey = getTeacherAssignmentErrorKey(
      assignTeachersMutation.error,
      'admin.groups.teachers.error',
    )
  }

  return {
    state: {
      groupId,
      group: groupData.group,
      pickerOptions,
      savedTeacherIds,
      savedTeacherNames,
      errorKey,
      mutationErrorKey,
      isNotFound,
      hasReadError,
      isPending: groupData.groupQuery.isPending || teacherOptions.isPending,
      isError: hasReadError,
      isFetching: groupData.groupQuery.isFetching || teacherOptions.isFetching,
      isTeachersFetching: teacherOptions.isFetching,
      isSubmitting: assignTeachersMutation.isPending || teachersField.isSubmitting,
      isReady: !!groupData.group && !hasReadError && !teacherOptions.isError,
    },
    queries: {
      group: groupData.groupQuery,
      users: teacherOptions.usersQuery,
    },
    mutations: { assignTeachers: assignTeachersMutation },
    functions: { handleSubmit, handleRetry, handleRetryTeachers },
    features: { teachersField },
  }
}
