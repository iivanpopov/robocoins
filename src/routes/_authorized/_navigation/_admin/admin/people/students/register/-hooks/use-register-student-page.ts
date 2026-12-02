import { useSelector } from '@tanstack/react-form'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useState, type SyntheticEvent } from 'react'

import { useCreateStudentStudentRegisterPost } from '#/api/hooks/useCreateStudentStudentRegisterPost'
import { getAllStudentsStudentGetQueryKey } from '#/api/hooks/useGetAllStudentsStudentGet'
import { useGetCoursesCourseGet } from '#/api/hooks/useGetCoursesCourseGet'
import type { StudentProfileResponse } from '#/api/types'
import type { CourseCategoryKey } from '#/api/types'
import { useAppForm } from '#/lib/form'
import { AVATARS, UKRAINIAN_LOCALE } from '#/routes/-constants'

import { RegisterStudentFormSchema, type RegisterStudentFormValues } from '../-schemas'
import { useCopyAccessCode } from '../../-hooks'
import { combineCourseGroups, getApiErrorKind, invalidateStudentCaches } from '../../-utils'

interface CreatedStudent {
  id: number
  name: string
  accessCode: string
}

export const useRegisterStudentPage = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [created, setCreated] = useState<CreatedStudent | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<CourseCategoryKey | 'all'>('all')
  const [courseFilter, setCourseFilter] = useState<number | null>(null)

  const coursesQuery = useGetCoursesCourseGet()

  const createMutation = useCreateStudentStudentRegisterPost({
    mutation: {
      retry: false,
      onSuccess: (data) => {
        const profile: StudentProfileResponse = {
          id: data.id,
          user_id: data.user_id,
          role: data.role,
          name: data.name,
          course_names: data.course_names,
          group_ids: data.group_ids,
          avatar: data.avatar,
          balance: data.balance,
        }

        queryClient.setQueryData<StudentProfileResponse[]>(
          getAllStudentsStudentGetQueryKey(),
          (students) =>
            [...(students ?? []).filter((student) => student.id !== profile.id), profile].toSorted(
              (first, second) => first.name.localeCompare(second.name, UKRAINIAN_LOCALE),
            ),
        )
        setCreated({ id: data.id, name: data.name, accessCode: data.access_code })
        void invalidateStudentCaches(queryClient)
      },
    },
  })

  const defaultValues: RegisterStudentFormValues = { name: '', avatar: AVATARS[0], groupIds: [] }
  const form = useAppForm({
    defaultValues,
    validators: { onChange: RegisterStudentFormSchema },
    listeners: {
      onChange: () => {
        if (!createMutation.isPending) createMutation.reset()
      },
    },
    onSubmit: (submission) => {
      if (createMutation.isPending || created) return
      const value = submission.value
      createMutation.mutate({
        body: { name: value.name.trim(), avatar: value.avatar, group_ids: value.groupIds },
      })
    },
  })

  const clipboard = useCopyAccessCode(created?.accessCode ?? '')
  const studentName = useSelector(form.store, (formState) => formState.values.name)

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (createMutation.isPending || created) return
    void form.handleSubmit()
  }

  const handleRetrySubmit = () => {
    if (createMutation.isPending || created) return
    createMutation.reset()
    void form.handleSubmit()
  }

  const handleGroupToggle = (groupId: number) => {
    if (createMutation.isPending || created) return
    const groupIds = form.getFieldValue('groupIds')
    const nextGroupIds = groupIds.includes(groupId)
      ? groupIds.filter((candidate) => candidate !== groupId)
      : [...groupIds, groupId]
    form.setFieldValue('groupIds', nextGroupIds)
  }

  const handleBack = () => {
    void navigate({ to: '/admin/people/students' })
  }

  const handleLogin = () => {
    window.location.assign('/login')
  }

  const handleRetryGroups = () => {
    if (coursesQuery.isError && !coursesQuery.isFetching) void coursesQuery.refetch()
  }

  const groups = combineCourseGroups(coursesQuery.data)
  const categories = [...new Set(groups.map((group) => group.category))]
  const categoryGroups = groups.filter(
    (group) => categoryFilter === 'all' || group.category === categoryFilter,
  )
  const courses = [
    ...new Map(
      categoryGroups.map((group) => [
        group.courseId,
        { id: group.courseId, name: group.courseName, category: group.category },
      ]),
    ).values(),
  ]
  const filteredGroups = groups.filter((group) => {
    const matchesCategory = categoryFilter === 'all' || group.category === categoryFilter
    const matchesCourse = courseFilter === null || group.courseId === courseFilter

    return matchesCategory && matchesCourse
  })
  const isGroupsPending = coursesQuery.isPending
  const isGroupsError = coursesQuery.isError
  const isGroupsRetrying = coursesQuery.isFetching
  const groupsError = coursesQuery.error ?? null

  return {
    state: {
      created,
      studentName,
      groups,
      categories,
      courses,
      filteredGroups,
      categoryFilter,
      courseFilter,
      isGroupsPending,
      isGroupsError,
      isGroupsRetrying,
      isGroupsEmpty: !isGroupsPending && !isGroupsError && !groups.length,
      groupsErrorKind: getApiErrorKind(groupsError),
      errorKind: getApiErrorKind(createMutation.error),
    },
    queries: { courses: coursesQuery },
    mutations: { create: createMutation },
    functions: {
      handleSubmit,
      handleRetrySubmit,
      handleGroupToggle,
      handleCategoryChange: (category: CourseCategoryKey | 'all') => {
        setCategoryFilter(category)
        setCourseFilter(null)
      },
      handleCourseFilterChange: (courseId: number) => {
        setCourseFilter((current) => {
          if (current === courseId) return null
          return courseId
        })
      },
      handleBack,
      handleLogin,
      handleRetryGroups,
    },
    features: { form, clipboard },
  }
}
