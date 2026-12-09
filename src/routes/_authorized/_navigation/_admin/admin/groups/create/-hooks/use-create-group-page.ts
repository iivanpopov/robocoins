import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { useCreateGroupGroupCreatePost } from '#/api/hooks/useCreateGroupGroupCreatePost'
import { useGetCoursesCourseGet } from '#/api/hooks/useGetCoursesCourseGet'
import type { GroupCreateRequest, GroupResponse } from '#/api/types'
import { useForm } from '#/hooks/use-form'

import { useTeacherOptions } from '../../-hooks/use-teacher-options'
import { invalidateGroupCaches } from '../../-lib/invalidate-group-caches'
import { CreateGroupStateSchema } from '../../-schemas/schemas'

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

  const initialValues: { name: string; courseId: string; teacherIds: number[] } = {
    name: '',
    courseId: '',
    teacherIds: [],
  }
  const form = useForm({
    initialValues,
    schema: CreateGroupStateSchema,
    shouldValidateOnChange: true,
  })

  const isFormSubmitting = form.isSubmitting

  const handleSubmit = form.handleSubmit((value) => {
    if (createGroupMutation.isPending || createdGroup) return
    const body: GroupCreateRequest = {
      name: value.name.trim(),
      course_id: Number(value.courseId),
    }
    if (value.teacherIds.length) body.teacher_ids = value.teacherIds
    createGroupMutation.mutate({ body })
  })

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

  return {
    state: {
      createdGroup,
      createdCourse,
      courses,
      courseItems,
      teacherOptions: teacherOptions.options,
      hasCourses: !!courses.length,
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
