import { useQueryClient } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { useAssignGroupTeachersGroupIdGroupIdTeachersPut } from '#/api/hooks/useAssignGroupTeachersGroupIdGroupIdTeachersPut'
import { useForm } from '#/hooks/use-form'
import { isNotFoundError } from '#/routes/-lib/request-error'

import type { TeacherOption } from '../../../-lib/teacher-option'

import { useGroupRecord } from '../../-hooks/use-group-record'
import { useTeacherOptions } from '../../../-hooks/use-teacher-options'
import { invalidateGroupCaches } from '../../../-lib/invalidate-group-caches'
import { GroupTeacherAssignmentStateSchema } from '../../../-schemas'

export const useGroupTeachersPage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/groups/$groupId/teachers/',
  })

  const groupId = params.groupId

  const [savedTeacherIds, setSavedTeacherIds] = useState<number[] | null>(null)
  const syncedGroupIdRef = useRef<number | null>(null)

  const queryClient = useQueryClient()

  const groupData = useGroupRecord(groupId)
  const teacherOptions = useTeacherOptions()
  const assignTeachersMutation = useAssignGroupTeachersGroupIdGroupIdTeachersPut({
    mutation: {
      retry: false,
    },
  })

  const form = useForm<{ teacherIds: number[] }>({
    initialValues: { teacherIds: [] },
    schema: GroupTeacherAssignmentStateSchema,
    shouldValidateOnChange: true,
    onChange: () => assignTeachersMutation.reset(),
  })

  const handleSyncTeachers = useEffectEvent((teacherIds: number[]) => {
    form.handleChange('teacherIds', teacherIds)
  })

  useEffect(() => {
    const group = groupData.group
    if (!group) return
    if (syncedGroupIdRef.current === group.id) return
    syncedGroupIdRef.current = group.id
    handleSyncTeachers(group.teacher_ids ?? [])
  }, [groupData.group])

  const handleSubmit = form.handleSubmit(async (values) => {
    if (assignTeachersMutation.isPending || savedTeacherIds) return
    try {
      await assignTeachersMutation.mutateAsync({
        path: { group_id: groupId },
        body: { teacher_ids: values.teacherIds },
      })
      setSavedTeacherIds(values.teacherIds)
      await invalidateGroupCaches(queryClient).catch(() => undefined)
    } catch {
      return
    }
  })

  const handleRetry = () => {
    if (groupData.groupQuery.isError && !groupData.groupQuery.isFetching) {
      void groupData.groupQuery.refetch()
    }
    if (teacherOptions.isError && !teacherOptions.isFetching) {
      void teacherOptions.usersQuery.refetch()
    }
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

  const isNotFound = isNotFoundError(groupData.groupQuery.error)
  const hasGroupError = groupData.groupQuery.isError && !isNotFound
  const hasReadError = hasGroupError || teacherOptions.isError
  const readError = teacherOptions.isError
    ? teacherOptions.usersQuery.error
    : hasGroupError
      ? groupData.groupQuery.error
      : null
  const readErrorFallback = teacherOptions.isError
    ? ('admin.groups.teachers.read' as const)
    : ('admin.groups.detail.error' as const)

  return {
    state: {
      groupId,
      group: groupData.group,
      pickerOptions,
      savedTeacherIds,
      savedTeacherNames,
      readError,
      readErrorFallback,
      isNotFound,
      hasReadError,
      isPending: groupData.groupQuery.isPending || teacherOptions.isPending,
      isError: hasReadError,
      isFetching: groupData.groupQuery.isFetching || teacherOptions.isFetching,
      isTeachersFetching: teacherOptions.isFetching,
      isSubmitting: assignTeachersMutation.isPending || form.isSubmitting,
      isReady: !!groupData.group && !hasReadError && !teacherOptions.isError,
    },
    queries: {
      group: groupData.groupQuery,
      users: teacherOptions.usersQuery,
    },
    mutations: { assignTeachers: assignTeachersMutation },
    functions: { handleSubmit, handleRetry, handleRetryTeachers },
    features: { form },
  }
}
