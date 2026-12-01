import { useSelector } from '@tanstack/react-form'
import { useQueryClient } from '@tanstack/react-query'
import type { SyntheticEvent } from 'react'
import { useState } from 'react'

import { useCreateGroupGroupCreatePost } from '#/api/hooks/useCreateGroupGroupCreatePost'
import { useGetCoursesCourseGet } from '#/api/hooks/useGetCoursesCourseGet'
import type { GroupCreateRequest, GroupResponse } from '#/api/types'
import { useAppForm } from '#/lib/form'

import { useTeacherOptions } from '../../-hooks'
import { CreateGroupStateSchema } from '../../-schemas'
import type { GroupErrorKey } from '../../-types'
import { getGroupErrorKey, invalidateGroupCaches } from '../../-utils'

export const useCreateGroupPage = () => {
  const [createdGroup, setCreatedGroup] = useState<GroupResponse | null>(null)

  const queryClient = useQueryClient()

  const coursesQuery = useGetCoursesCourseGet()
  const teacherOptions = useTeacherOptions()
  const createGroupMutation = useCreateGroupGroupCreatePost({
    mutation: {
      onSuccess: async (group) => {
        setCreatedGroup(group)
        await invalidateGroupCaches(queryClient).catch(() => undefined)
      },
    },
  })

  const defaultValues: { name: string; courseId: string; teacherIds: number[] } = {
    name: '',
    courseId: '',
    teacherIds: [],
  }
  const form = useAppForm({
    defaultValues,
    validators: { onChange: CreateGroupStateSchema },
    listeners: { onChange: () => createGroupMutation.reset() },
    onSubmit: (submission) => {
      if (createGroupMutation.isPending || createdGroup) return
      const value = submission.value
      const body: GroupCreateRequest = {
        name: value.name.trim(),
        course_id: Number(value.courseId),
      }
      if (value.teacherIds.length) body.teacher_ids = value.teacherIds
      createGroupMutation.mutate({ body })
    },
  })

  const isFormSubmitting = useSelector(form.store, (formState) => formState.isSubmitting)

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (createGroupMutation.isPending || createdGroup) return
    void form.handleSubmit()
  }

  const handleCreateAnother = () => {
    if (createGroupMutation.isPending) return
    setCreatedGroup(null)
    createGroupMutation.reset()
    form.reset()
  }

  const handleRetryCourses = () => {
    if (coursesQuery.isFetching) return
    void coursesQuery.refetch()
  }

  const handleRetryTeachers = () => {
    if (teacherOptions.isFetching) return
    void teacherOptions.usersQuery.refetch()
  }

  const courses = coursesQuery.data ?? []
  const courseItems = courses.map((course) => ({
    value: String(course.id),
    label: course.name,
    category: course.category,
  }))
  const createdCourse = courses.find((course) => course.id === createdGroup?.course_id) ?? null

  let coursesErrorKey: GroupErrorKey | null = null
  if (coursesQuery.isError) {
    coursesErrorKey = getGroupErrorKey(coursesQuery.error, 'admin.groups.detail.error')
  }

  let errorKey: GroupErrorKey | null = null
  if (createGroupMutation.isError) {
    if (createGroupMutation.error.status === 422) {
      errorKey = 'admin.groups.create.error.validation'
    } else {
      errorKey = getGroupErrorKey(createGroupMutation.error, 'admin.groups.create.error')
    }
  }

  return {
    state: {
      createdGroup,
      createdCourse,
      courses,
      courseItems,
      teacherOptions: teacherOptions.options,
      hasCourses: !!courses.length,
      coursesErrorKey,
      errorKey,
      isCoursesPending: coursesQuery.isPending,
      isCoursesError: coursesQuery.isError,
      isCoursesFetching: coursesQuery.isFetching,
      isTeachersPending: teacherOptions.isPending,
      isTeachersError: teacherOptions.isError,
      isTeachersFetching: teacherOptions.isFetching,
      isSubmitting: createGroupMutation.isPending || isFormSubmitting,
    },
    queries: { courses: coursesQuery, users: teacherOptions.usersQuery },
    mutations: { createGroup: createGroupMutation },
    functions: { handleSubmit, handleCreateAnother, handleRetryCourses, handleRetryTeachers },
    features: { form },
  }
}
